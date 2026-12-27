
package com.applytrack.backend.repository;

import com.applytrack.backend.entity.Internship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InternshipRepository
        extends JpaRepository<Internship, Long> {

    // Find all internships belonging to a user
    List<Internship> findAllByUser_Email(String email);

    // Find a particular internship belonging to a user
    Optional<Internship> findByIdAndUser_Email(Long id, String email);
}
