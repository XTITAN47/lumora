package com.lecturelens.orchestrator.repository;

import com.lecturelens.orchestrator.domain.Artifact;
import com.lecturelens.orchestrator.domain.ArtifactKind;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ArtifactRepository extends JpaRepository<Artifact, UUID> {

    Optional<Artifact> findByJobIdAndKind(UUID jobId, ArtifactKind kind);
}
