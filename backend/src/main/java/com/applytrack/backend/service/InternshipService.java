
package com.applytrack.backend.service;

import com.applytrack.backend.entity.Internship;
import com.applytrack.backend.entity.User;
import com.applytrack.backend.repository.InternshipRepository;
import com.applytrack.backend.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InternshipService {

    private final InternshipRepository internshipRepository;
    private final UserRepository userRepository;

    public InternshipService(
            InternshipRepository internshipRepository,
            UserRepository userRepository) {

        this.internshipRepository = internshipRepository;
        this.userRepository = userRepository;
    }

    // Get all internships belonging to the user
    public List<Internship> getAllInternships(String email) {
        return internshipRepository.findAllByUser_Email(email);
    }

    // Add internship for the logged-in user
    public Internship addInternship(Internship internship, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        internship.setUser(user);

        return internshipRepository.save(internship);
    }

    // Get one internship belonging to the user
    public Internship getInternshipById(Long id, String email) {
        return internshipRepository
                .findByIdAndUser_Email(id, email)
                .orElse(null);
    }

    // Update internship
    public Internship updateInternship(
            Long id, Internship updatedInternship, String email) {

        Internship existing = getInternshipById(id, email);

        if (existing == null) {
            return null;
        }

        existing.setCompanyName(updatedInternship.getCompanyName());
        existing.setRole(updatedInternship.getRole());
        existing.setLocation(updatedInternship.getLocation());
        existing.setStipend(updatedInternship.getStipend());
        existing.setStatus(updatedInternship.getStatus());
        existing.setAppliedDate(updatedInternship.getAppliedDate());
        existing.setFollowUpDate(updatedInternship.getFollowUpDate());
        existing.setNotes(updatedInternship.getNotes());

        return internshipRepository.save(existing);
    }

    // Delete internship
    public boolean deleteInternship(Long id, String email) {

        Internship existing = getInternshipById(id, email);

        if (existing == null) {
            return false;
        }

        internshipRepository.delete(existing);
        return true;
    }
}
