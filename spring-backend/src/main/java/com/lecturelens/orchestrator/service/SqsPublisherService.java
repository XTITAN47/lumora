package com.lecturelens.orchestrator.service;

import tools.jackson.databind.ObjectMapper;
import com.lecturelens.orchestrator.domain.Job;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.sqs.SqsClient;
import software.amazon.awssdk.services.sqs.model.SendMessageRequest;

import java.util.Map;
import java.util.UUID;

@Service
public class SqsPublisherService {

    private static final Logger log = LoggerFactory.getLogger(SqsPublisherService.class);

    private final SqsClient sqsClient;
    private final ObjectMapper objectMapper;
    private final String queueUrl;
    private final String s3Bucket;

    public SqsPublisherService(SqsClient sqsClient,
                               ObjectMapper objectMapper,
                               @Value("${app.aws.sqs.queue-url}") String queueUrl,
                               @Value("${app.aws.s3.bucket}") String s3Bucket) {
        this.sqsClient = sqsClient;
        this.objectMapper = objectMapper;
        this.queueUrl = queueUrl;
        this.s3Bucket = s3Bucket;
    }

    public void publishJobMessage(Job job, UUID userId) {
        try {
            Map<String, String> message = Map.of(
                    "jobId", job.getId().toString(),
                    "userId", userId.toString(),
                    "sourceType", job.getSourceType().name(),
                    "sourceRef", job.getSourceRef(),
                    "mode", job.getMode().name(),
                    "s3Bucket", s3Bucket
            );

            String json = objectMapper.writeValueAsString(message);

            sqsClient.sendMessage(SendMessageRequest.builder()
                    .queueUrl(queueUrl)
                    .messageBody(json)
                    .build());

            log.info("Published SQS message for jobId={} userId={}", job.getId(), userId);
        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to publish SQS message for jobId=" + job.getId(), e);
        }
    }
}
