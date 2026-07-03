package com.abc.symposium.service;

import com.abc.symposium.model.Speaker;
import com.abc.symposium.repository.SpeakerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class SpeakerService {

    private final SpeakerRepository speakerRepository;

    @Autowired
    public SpeakerService(SpeakerRepository speakerRepository) {
        this.speakerRepository = speakerRepository;
    }

    public List<Speaker> getAllSpeakers() {
        return speakerRepository.findAll();
    }

    public Optional<Speaker> getSpeakerById(Long id) {
        return speakerRepository.findById(id);
    }

    public Speaker createSpeaker(Speaker speaker) {
        return speakerRepository.save(speaker);
    }

    public Optional<Speaker> updateSpeaker(Long id, Speaker updatedSpeaker) {
        return speakerRepository.findById(id).map(existing -> {
            existing.setName(updatedSpeaker.getName());
            existing.setDesignation(updatedSpeaker.getDesignation());
            existing.setTopic(updatedSpeaker.getTopic());
            existing.setBio(updatedSpeaker.getBio());
            existing.setPhotoUrl(updatedSpeaker.getPhotoUrl());
            return speakerRepository.save(existing);
        });
    }

    public boolean deleteSpeaker(Long id) {
        if (speakerRepository.existsById(id)) {
            speakerRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
