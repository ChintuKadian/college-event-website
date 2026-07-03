package com.abc.symposium.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "speakers")
public class Speaker {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Name is required")
    @Column(nullable = false)
    private String name;

    @NotBlank(message = "Designation is required")
    @Column(nullable = false)
    private String designation;

    @NotBlank(message = "Topic is required")
    @Column(nullable = false)
    private String topic;

    @NotBlank(message = "Bio is required")
    @Column(columnDefinition = "TEXT", nullable = false)
    private String bio;

    @NotBlank(message = "Photo URL is required")
    @Column(nullable = false)
    private String photoUrl;

    public Speaker() {
    }

    public Speaker(String name, String designation, String topic, String bio, String photoUrl) {
        this.name = name;
        this.designation = designation;
        this.topic = topic;
        this.bio = bio;
        this.photoUrl = photoUrl;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }
}
