package com.abc.symposium.service;

import com.abc.symposium.model.Announcement;
import com.abc.symposium.repository.AnnouncementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;

    @Autowired
    public AnnouncementService(AnnouncementRepository announcementRepository) {
        this.announcementRepository = announcementRepository;
    }

    public List<Announcement> getAllAnnouncements() {
        return announcementRepository.findAll();
    }

    public Optional<Announcement> getAnnouncementById(Long id) {
        return announcementRepository.findById(id);
    }

    public Announcement createAnnouncement(Announcement announcement) {
        return announcementRepository.save(announcement);
    }

    public Optional<Announcement> updateAnnouncement(Long id, Announcement updatedAnnouncement) {
        return announcementRepository.findById(id).map(existing -> {
            existing.setTitle(updatedAnnouncement.getTitle());
            existing.setDescription(updatedAnnouncement.getDescription());
            if (updatedAnnouncement.getDate() != null) {
                existing.setDate(updatedAnnouncement.getDate());
            }
            return announcementRepository.save(existing);
        });
    }

    public boolean deleteAnnouncement(Long id) {
        if (announcementRepository.existsById(id)) {
            announcementRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
