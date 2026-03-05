package com.lecturelens.orchestrator.service;

import com.lecturelens.orchestrator.domain.Job;
import com.lecturelens.orchestrator.domain.JobStatus;
import com.lecturelens.orchestrator.domain.Notes;
import com.lecturelens.orchestrator.dto.request.CreateJobRequest;
import com.lecturelens.orchestrator.dto.response.CitationResponse;
import com.lecturelens.orchestrator.dto.response.JobResponse;
import com.lecturelens.orchestrator.dto.response.NotesResponse;
import com.lecturelens.orchestrator.dto.response.PagedResponse;
import com.lecturelens.orchestrator.exception.JobNotFoundException;
import com.lecturelens.orchestrator.exception.NotesNotReadyException;
import com.lecturelens.orchestrator.repository.JobRepository;
import com.lecturelens.orchestrator.repository.NotesRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final NotesRepository notesRepository;
    private final SqsPublisherService sqsPublisherService;

    public JobService(JobRepository jobRepository,
                      NotesRepository notesRepository,
                      SqsPublisherService sqsPublisherService) {
        this.jobRepository = jobRepository;
        this.notesRepository = notesRepository;
        this.sqsPublisherService = sqsPublisherService;
    }

    public JobResponse createJob(CreateJobRequest request, UUID userId) {
        Job job = new Job();
        job.setUserId(userId);
        job.setSourceType(request.sourceType());
        job.setSourceRef(request.sourceRef());
        job.setMode(request.mode());
        job.setName(request.name());
        job.setDescription(request.description());
        job.setSubject(request.subject());
        job.setStatus(JobStatus.QUEUED);
        job.setProgressPct(0);
        job.setCreatedAt(Instant.now());
        job.setUpdatedAt(Instant.now());

        Job savedJob = jobRepository.save(job);

        sqsPublisherService.publishJobMessage(savedJob, userId);

        return toJobResponse(savedJob);
    }

    public PagedResponse<JobResponse> getJobs(UUID userId, int page, int size) {
        Page<Job> jobPage = jobRepository.findByUserIdOrderByCreatedAtDesc(
                userId, PageRequest.of(page, size));

        List<JobResponse> items = jobPage.getContent().stream()
                .map(this::toJobResponse)
                .collect(Collectors.toList());

        return new PagedResponse<>(
                items,
                jobPage.getNumber(),
                jobPage.getSize(),
                jobPage.getTotalElements(),
                jobPage.getTotalPages()
        );
    }

    public JobResponse getJob(UUID jobId, UUID userId) {
        Job job = jobRepository.findByIdAndUserId(jobId, userId)
                .orElseThrow(() -> new JobNotFoundException(jobId));
        return toJobResponse(job);
    }

    public NotesResponse getNotes(UUID jobId, UUID userId) {
        jobRepository.findByIdAndUserId(jobId, userId)
                .orElseThrow(() -> new JobNotFoundException(jobId));

        Notes notes = notesRepository.findByJobId(jobId)
                .orElseThrow(() -> new NotesNotReadyException(jobId));

        return toNotesResponse(notes);
    }

    public Notes getNotesEntity(UUID jobId, UUID userId) {
        jobRepository.findByIdAndUserId(jobId, userId)
                .orElseThrow(() -> new JobNotFoundException(jobId));

        return notesRepository.findByJobId(jobId)
                .orElseThrow(() -> new NotesNotReadyException(jobId));
    }

    private JobResponse toJobResponse(Job job) {
        return new JobResponse(
                job.getId().toString(),
                job.getSourceType().name(),
                job.getSourceRef(),
                job.getMode().name(),
                job.getStatus().name(),
                job.getProgressPct(),
                job.getErrorMessage(),
                DateTimeFormatter.ISO_INSTANT.format(job.getCreatedAt()),
                DateTimeFormatter.ISO_INSTANT.format(job.getUpdatedAt()),
                job.getName(),
                job.getDescription(),
                job.getSubject()
        );
    }

    private NotesResponse toNotesResponse(Notes notes) {
        List<CitationResponse> citationResponses = notes.getCitations() == null
                ? List.of()
                : notes.getCitations().stream()
                        .map(c -> new CitationResponse(c.claim(), c.sourceUrl(), c.title()))
                        .collect(Collectors.toList());

        return new NotesResponse(
                notes.getJobId().toString(),
                notes.getContentMarkdown(),
                citationResponses,
                DateTimeFormatter.ISO_INSTANT.format(notes.getCreatedAt())
        );
    }
}
