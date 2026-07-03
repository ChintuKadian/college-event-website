package com.abc.symposium.config;

import com.abc.symposium.model.Announcement;
import com.abc.symposium.model.Schedule;
import com.abc.symposium.model.Speaker;
import com.abc.symposium.repository.AnnouncementRepository;
import com.abc.symposium.repository.ScheduleRepository;
import com.abc.symposium.repository.SpeakerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.util.Arrays;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final ScheduleRepository scheduleRepository;
    private final SpeakerRepository speakerRepository;
    private final AnnouncementRepository announcementRepository;

    @Autowired
    public DatabaseSeeder(ScheduleRepository scheduleRepository,
                          SpeakerRepository speakerRepository,
                          AnnouncementRepository announcementRepository) {
        this.scheduleRepository = scheduleRepository;
        this.speakerRepository = speakerRepository;
        this.announcementRepository = announcementRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        seedAnnouncements();
        seedSpeakers();
        seedSchedules();
    }

    private void seedAnnouncements() {
        if (announcementRepository.count() == 0) {
            Announcement a1 = new Announcement(
                    "Registration Deadline Extended!",
                    "Great news! Due to overwhelming interest, online registration has been extended. Secure your slot and join workshops led by industry leaders.",
                    LocalDate.now()
            );
            Announcement a2 = new Announcement(
                    "Symposium Kits & Welcome Desk",
                    "All registered attendees can pick up their tech kits, badges, and food coupons from the main lobby desk starting at 8:00 AM on the day of the event.",
                    LocalDate.now().minusDays(1)
            );
            Announcement a3 = new Announcement(
                    "Symposium Theme Unveiled: NextGen Tech",
                    "We are proud to present this year's theme: 'Building the Decentralized Intelligent Future'. Deep dive into Generative AI, Zero Trust Security, and Web Components.",
                    LocalDate.now().minusDays(3)
            );
            announcementRepository.saveAll(Arrays.asList(a1, a2, a3));
            System.out.println("Seeded default announcements.");
        }
    }

    private void seedSpeakers() {
        if (speakerRepository.count() == 0) {
            Speaker s1 = new Speaker(
                    "Dr. Sarah Jenkins",
                    "Principal Research Scientist, DeepAI Labs",
                    "Generative AI in Production",
                    "Dr. Jenkins has 15+ years of experience in deep learning and NLP. She leads generative AI product research, focusing on scalable inference architectures.",
                    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200"
            );
            Speaker s2 = new Speaker(
                    "Marcus Chen",
                    "Lead Frontend Architect, Vercel",
                    "Modern Web Frontend Architectures",
                    "Marcus is a frontend developer advocate passionate about serverless rendering, web performance optimization, and custom component design.",
                    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200"
            );
            Speaker s3 = new Speaker(
                    "Elena Rostova",
                    "Chief Security Officer, CyberGuard",
                    "Ethical Hacking & Zero-Trust Security",
                    "Elena specializes in automated penetration testing and threat intelligence modeling. She is a regular speaker at major global tech security panels.",
                    "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200"
            );
            speakerRepository.saveAll(Arrays.asList(s1, s2, s3));
            System.out.println("Seeded default speakers.");
        }
    }

    private void seedSchedules() {
        if (scheduleRepository.count() == 0) {
            Schedule sch1 = new Schedule(
                    "Modern Web Frontend Architectures",
                    "10:00 AM - 11:30 AM",
                    "Seminar Hall A",
                    "Web Development"
            );
            Schedule sch2 = new Schedule(
                    "Generative AI in Production",
                    "11:45 AM - 01:15 PM",
                    "Main Auditorium",
                    "AI & Machine Learning"
            );
            Schedule sch3 = new Schedule(
                    "Ethical Hacking & Zero-Trust Security",
                    "02:00 PM - 03:30 PM",
                    "Lab 3 (CS Dept)",
                    "Cybersecurity"
            );
            scheduleRepository.saveAll(Arrays.asList(sch1, sch2, sch3));
            System.out.println("Seeded default schedules.");
        }
    }
}
