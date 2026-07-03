package com.abc.symposium.service;

import com.abc.symposium.model.Schedule;
import com.abc.symposium.repository.ScheduleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;

    @Autowired
    public ScheduleService(ScheduleRepository scheduleRepository) {
        this.scheduleRepository = scheduleRepository;
    }

    public List<Schedule> getAllSchedules() {
        return scheduleRepository.findAll();
    }

    public Optional<Schedule> getScheduleById(Long id) {
        return scheduleRepository.findById(id);
    }

    public Schedule createSchedule(Schedule schedule) {
        return scheduleRepository.save(schedule);
    }

    public Optional<Schedule> updateSchedule(Long id, Schedule updatedSchedule) {
        return scheduleRepository.findById(id).map(existing -> {
            existing.setTitle(updatedSchedule.getTitle());
            existing.setTime(updatedSchedule.getTime());
            existing.setVenue(updatedSchedule.getVenue());
            existing.setTrack(updatedSchedule.getTrack());
            return scheduleRepository.save(existing);
        });
    }

    public boolean deleteSchedule(Long id) {
        if (scheduleRepository.existsById(id)) {
            scheduleRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
