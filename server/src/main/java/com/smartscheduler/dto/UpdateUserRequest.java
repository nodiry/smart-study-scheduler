package com.smartscheduler.dto;

import com.smartscheduler.model.Camera;

import java.util.List;

public class UpdateUserRequest {
    private String username;
    private Camera camera;
    private List<Object> subjects;

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public Camera getCamera() { return camera; }
    public void setCamera(Camera camera) { this.camera = camera; }
    public List<Object> getSubjects() { return subjects; }
    public void setSubjects(List<Object> subjects) { this.subjects = subjects; }
}
