package com.abc.symposium.controller;

import com.abc.symposium.model.Registration;
import com.abc.symposium.service.AnnouncementService;
import com.abc.symposium.service.RegistrationService;
import com.abc.symposium.service.ScheduleService;
import com.abc.symposium.service.SpeakerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
public class RegistrationController {

    private final RegistrationService registrationService;
    private final ScheduleService scheduleService;
    private final SpeakerService speakerService;
    private final AnnouncementService announcementService;

    @Autowired
    public RegistrationController(RegistrationService registrationService,
                                  ScheduleService scheduleService,
                                  SpeakerService speakerService,
                                  AnnouncementService announcementService) {
        this.registrationService = registrationService;
        this.scheduleService = scheduleService;
        this.speakerService = speakerService;
        this.announcementService = announcementService;
    }

    // Public student registration endpoint
    @PostMapping("/api/register")
    public ResponseEntity<Registration> registerStudent(@Valid @RequestBody Registration registration) {
        Registration saved = registrationService.createRegistration(registration);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // Admin endpoint: view all registrations
    @GetMapping("/api/registrations")
    public ResponseEntity<List<Registration>> getAllRegistrations() {
        return ResponseEntity.ok(registrationService.getAllRegistrations());
    }

    // Admin endpoint: delete a registration
    @DeleteMapping("/api/registrations/{id}")
    public ResponseEntity<Void> deleteRegistration(@PathVariable Long id) {
        if (registrationService.deleteRegistration(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    // Admin endpoint: get counts for the dashboard
    @GetMapping("/api/registrations/stats")
    public ResponseEntity<Map<String, Long>> getDashboardStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("totalRegistrations", registrationService.getCount());
        stats.put("totalSpeakers", (long) speakerService.getAllSpeakers().size());
        stats.put("totalSessions", (long) scheduleService.getAllSchedules().size());
        stats.put("totalAnnouncements", (long) announcementService.getAllAnnouncements().size());
        return ResponseEntity.ok(stats);
    }
}
