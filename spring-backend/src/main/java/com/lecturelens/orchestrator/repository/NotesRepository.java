package com.lecturelens.orchestrator.repository;

import com.lecturelens.orchestrator.domain.Notes;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface NotesRepository extends JpaRepository<Notes, UUID> {

    Optional<Notes> findByJobId(UUID jobId);
}
