package com.lecturelens.orchestrator.service;

import com.lecturelens.orchestrator.dto.request.PresignRequest;
import com.lecturelens.orchestrator.dto.response.PresignResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import java.time.Duration;
import java.util.UUID;

@Service
public class PresignService {

    private final S3Presigner s3Presigner;
    private final String bucket;

    public PresignService(S3Presigner s3Presigner,
                          @Value("${app.aws.s3.bucket}") String bucket) {
        this.s3Presigner = s3Presigner;
        this.bucket = bucket;
    }

    public PresignResponse generatePresignedUrl(PresignRequest request, UUID userId) {
        UUID tempId = UUID.randomUUID();
        String ext = request.filename().contains(".")
                ? request.filename().substring(request.filename().lastIndexOf("."))
                : "";
        String s3Key = "uploads/" + userId + "/" + tempId + "/original" + ext;

        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(bucket)
                .key(s3Key)
                .contentType(request.contentType())
                .build();

        PutObjectPresignRequest presignRequest = PutObjectPresignRequest.builder()
                .signatureDuration(Duration.ofMinutes(15))
                .putObjectRequest(putObjectRequest)
                .build();

        PresignedPutObjectRequest presignedRequest = s3Presigner.presignPutObject(presignRequest);

        return new PresignResponse(presignedRequest.url().toString(), s3Key);
    }
}
