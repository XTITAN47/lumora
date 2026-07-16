import boto3

def init():
    print("Initializing Localstack resources...")
    
    # SQS
    sqs = boto3.client('sqs', endpoint_url='http://localhost:4566', region_name='us-east-1', aws_access_key_id='test', aws_secret_access_key='test')
    try:
        response = sqs.create_queue(QueueName='notes-jobs-queue')
        print(f"Queue created: {response.get('QueueUrl')}")
    except Exception as e:
        print(f"Error creating queue: {e}")

    # S3
    s3 = boto3.client('s3', endpoint_url='http://localhost:4566', region_name='us-east-1', aws_access_key_id='test', aws_secret_access_key='test')
    try:
        s3.create_bucket(Bucket='lecturelens-dev')
        print("Bucket lecturelens-dev created.")
    except Exception as e:
        print(f"Error creating bucket: {e}")

    # S3 CORS — allow frontend (localhost:3000) to PUT directly via presigned URLs
    try:
        s3.put_bucket_cors(
            Bucket='lecturelens-dev',
            CORSConfiguration={
                'CORSRules': [{
                    'AllowedOrigins': ['http://localhost:3000'],
                    'AllowedMethods': ['GET', 'PUT', 'POST', 'HEAD'],
                    'AllowedHeaders': ['*'],
                    'ExposeHeaders': ['ETag'],
                    'MaxAgeSeconds': 3600
                }]
            }
        )
        print("CORS configured on lecturelens-dev bucket.")
    except Exception as e:
        print(f"Error configuring CORS: {e}")

if __name__ == '__main__':
    init()

