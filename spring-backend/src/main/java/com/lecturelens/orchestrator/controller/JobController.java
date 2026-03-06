package com.lecturelens.orchestrator.controller;

import com.lecturelens.orchestrator.domain.Notes;
import com.lecturelens.orchestrator.dto.request.CreateJobRequest;
import com.lecturelens.orchestrator.dto.response.ApiErrorResponse;
import com.lecturelens.orchestrator.dto.response.JobResponse;
import com.lecturelens.orchestrator.dto.response.NotesResponse;
import com.lecturelens.orchestrator.dto.response.PagedResponse;
import com.lecturelens.orchestrator.security.UserPrincipal;
import com.lecturelens.orchestrator.service.ExportService;
import com.lecturelens.orchestrator.service.JobService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;
    private final ExportService exportService;

    public JobController(JobService jobService, ExportService exportService) {
        this.jobService = jobService;
        this.exportService = exportService;
    }

    @PostMapping
    public ResponseEntity<JobResponse> createJob(
            @Valid @RequestBody CreateJobRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        JobResponse response = jobService.createJob(request, principal.getUserId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PagedResponse<JobResponse>> getJobs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UserPrincipal principal) {
        PagedResponse<JobResponse> response = jobService.getJobs(
                principal.getUserId(), page, size);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobResponse> getJob(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        JobResponse response = jobService.getJob(id, principal.getUserId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/notes")
    public ResponseEntity<NotesResponse> getNotes(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        NotesResponse response = jobService.getNotes(id, principal.getUserId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/export")
    public ResponseEntity<?> exportNotes(
            @PathVariable UUID id,
            @RequestParam String fmt,
            @AuthenticationPrincipal UserPrincipal principal) {

        Notes notes = jobService.getNotesEntity(id, principal.getUserId());

        if ("md".equals(fmt)) {
            byte[] bytes = exportService.toMarkdownBytes(notes.getContentMarkdown());
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType("text/markdown"))
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"notes-" + id + ".md\"")
                    .body(bytes);
        }

        if ("pdf".equals(fmt)) {
            byte[] bytes = exportService.toPdfBytes(notes.getContentMarkdown());
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"notes-" + id + ".pdf\"")
                    .body(bytes);
        }

        ApiErrorResponse error = new ApiErrorResponse(
                "VALIDATION_ERROR",
                "fmt must be 'pdf' or 'md'"
        );
        return ResponseEntity.badRequest().body(error);
    }
}
