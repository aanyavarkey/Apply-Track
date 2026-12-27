
package com.applytrack.backend.controller;

import com.applytrack.backend.entity.Internship;
import com.applytrack.backend.service.InternshipService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internships")
@CrossOrigin(origins = "http://localhost:5173")
public class InternshipController {

    private final InternshipService internshipService;

    public InternshipController(InternshipService internshipService) {
        this.internshipService = internshipService;
    }

    @GetMapping
    public List<Internship> getAllInternships(
            Authentication authentication) {

        return internshipService.getAllInternships(
                authentication.getName()
        );
    }

    @PostMapping
    public Internship addInternship(
            @RequestBody Internship internship,
            Authentication authentication) {

        return internshipService.addInternship(
                internship,
                authentication.getName()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Internship> getInternshipById(
            @PathVariable Long id,
            Authentication authentication) {

        Internship internship =
                internshipService.getInternshipById(
                        id, authentication.getName()
                );

        if (internship == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(internship);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Internship> updateInternship(
            @PathVariable Long id,
            @RequestBody Internship internship,
            Authentication authentication) {

        Internship updated =
                internshipService.updateInternship(
                        id, internship, authentication.getName()
                );

        if (updated == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInternship(
            @PathVariable Long id,
            Authentication authentication) {

        boolean deleted =
                internshipService.deleteInternship(
                        id, authentication.getName()
                );

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}
