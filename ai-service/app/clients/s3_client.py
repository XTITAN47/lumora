import boto3
import botocore
from app.config import settings

s3 = boto3.client(
    "s3", 
    region_name=settings.aws_region,
    endpoint_url=settings.get_aws_endpoint_url,
    aws_access_key_id=settings.aws_access_key_id,
    aws_secret_access_key=settings.aws_secret_access_key
)

def download_file(bucket: str, key: str, download_path: str) -> None:
    s3.download_file(bucket, key, download_path)

def upload_file(upload_path: str, bucket: str, key: str) -> None:
    s3.upload_file(upload_path, bucket, key)

def get_object_as_string(bucket: str, key: str) -> str:
    response = s3.get_object(Bucket=bucket, Key=key)
    return response['Body'].read().decode('utf-8')

def put_object_as_string(bucket: str, key: str, body: str) -> None:
    s3.put_object(Bucket=bucket, Key=key, Body=body.encode('utf-8'))

def delete_prefix(bucket: str, prefix: str) -> None:
    paginator = s3.get_paginator('list_objects_v2')
    pages = paginator.paginate(Bucket=bucket, Prefix=prefix)
    
    delete_us = dict(Objects=[])
    for item in pages.search('Contents'):
        if item:
            delete_us['Objects'].append(dict(Key=item['Key']))
            
            if len(delete_us['Objects']) >= 1000:
                s3.delete_objects(Bucket=bucket, Delete=delete_us)
                delete_us = dict(Objects=[])
                
    if len(delete_us['Objects']):
        s3.delete_objects(Bucket=bucket, Delete=delete_us)

def object_exists(bucket: str, key: str) -> bool:
    try:
        s3.head_object(Bucket=bucket, Key=key)
        return True
    except botocore.exceptions.ClientError as e:
        if e.response['Error']['Code'] == "404":
            return False
        raise

def prefix_has_objects(bucket: str, prefix: str) -> bool:
    """Check if any objects exist under the given S3 prefix."""
    response = s3.list_objects_v2(Bucket=bucket, Prefix=prefix, MaxKeys=1)
    return response.get('KeyCount', 0) > 0

def list_keys(bucket: str, prefix: str) -> list[str]:
    """List all object keys under the given S3 prefix."""
    keys = []
    paginator = s3.get_paginator('list_objects_v2')
    pages = paginator.paginate(Bucket=bucket, Prefix=prefix)
    for page in pages:
        for obj in page.get('Contents', []):
            keys.append(obj['Key'])
    return keys
