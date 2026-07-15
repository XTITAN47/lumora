package com.lecturelens.orchestrator.service;

import com.lecturelens.orchestrator.domain.Artifact;
import com.lecturelens.orchestrator.domain.Job;
import com.lecturelens.orchestrator.domain.JobStatus;
import com.lecturelens.orchestrator.domain.Notes;
import com.lecturelens.orchestrator.dto.request.InternalArtifactRequest;
import com.lecturelens.orchestrator.dto.request.InternalCompleteRequest;
import com.lecturelens.orchestrator.dto.request.InternalFailRequest;
import com.lecturelens.orchestrator.dto.request.InternalProgressRequest;
import com.lecturelens.orchestrator.exception.JobNotFoundException;
import com.lecturelens.orchestrator.repository.ArtifactRepository;
import com.lecturelens.orchestrator.repository.JobRepository;
import com.lecturelens.orchestrator.repository.NotesRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class InternalCallbackService {

    private final JobRepository jobRepository;
    private final NotesRepository notesRepository;
    private final ArtifactRepository artifactRepository;

    public InternalCallbackService(JobRepository jobRepository,
                                   NotesRepository notesRepository,
                                   ArtifactRepository artifactRepository) {
        this.jobRepository = jobRepository;
        this.notesRepository = notesRepository;
        this.artifactRepository = artifactRepository;
    }

    @Transactional
    public void updateProgress(UUID jobId, InternalProgressRequest request) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new JobNotFoundException(jobId));

        job.setStatus(request.status());
        job.setProgressPct(request.progressPct());
        job.setUpdatedAt(Instant.now());

        jobRepository.save(job);
    }

    @Transactional
    public void completeJob(UUID jobId, InternalCompleteRequest request) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new JobNotFoundException(jobId));

        job.setStatus(JobStatus.DONE);
        job.setProgressPct(100);
        job.setUpdatedAt(Instant.now());
        jobRepository.save(job);

        Notes notes = notesRepository.findByJobId(jobId)
                .orElseGet(() -> {
                    Notes n = new Notes();
                    n.setJobId(jobId);
                    n.setCreatedAt(Instant.now());
                    return n;
                });

        notes.setContentMarkdown(request.notesMarkdown());
        notes.setCitations(request.citations());

        notesRepository.save(notes);
    }

    @Transactional
    public void failJob(UUID jobId, InternalFailRequest request) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new JobNotFoundException(jobId));

        job.setStatus(JobStatus.FAILED);
        job.setErrorMessage(request.errorMessage());
        job.setUpdatedAt(Instant.now());
        // Do NOT change progressPct — freeze at last known value per contracts.md

        jobRepository.save(job);
    }

    @Transactional
    public UUID registerArtifact(UUID jobId, InternalArtifactRequest request) {
        jobRepository.findById(jobId)
                .orElseThrow(() -> new JobNotFoundException(jobId));

        return artifactRepository.findByJobIdAndKind(jobId, request.kind())
                .map(existing -> {
                    existing.setS3Key(request.s3Key());
                    artifactRepository.save(existing);
                    return existing.getId();
                })
                .orElseGet(() -> {
                    Artifact artifact = new Artifact();
                    artifact.setJobId(jobId);
                    artifact.setKind(request.kind());
                    artifact.setS3Key(request.s3Key());
                    artifact.setCreatedAt(Instant.now());
                    artifactRepository.save(artifact);
                    return artifact.getId();
                });
    }
}
