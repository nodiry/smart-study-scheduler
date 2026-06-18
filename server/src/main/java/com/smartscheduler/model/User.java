package com.smartscheduler.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "users")
public class User {

    @Id
    @JsonProperty("_id")
    private String id;

    @Indexed(unique = true)
    private String email;

    @JsonIgnore
    private String password;

    private Long created;
    private Long modified;
    private String username;
    private String deviceId;
    private Camera camera;
    private List<Object> subjects = new ArrayList<>();
    private Object ocean;
    private Object asrs;
    private Object mctq;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Long getCreated() { return created; }
    public void setCreated(Long created) { this.created = created; }

    public Long getModified() { return modified; }
    public void setModified(Long modified) { this.modified = modified; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getDeviceId() { return deviceId; }
    public void setDeviceId(String deviceId) { this.deviceId = deviceId; }

    public Camera getCamera() { return camera; }
    public void setCamera(Camera camera) { this.camera = camera; }

    public List<Object> getSubjects() { return subjects; }
    public void setSubjects(List<Object> subjects) { this.subjects = subjects; }

    public Object getOcean() { return ocean; }
    public void setOcean(Object ocean) { this.ocean = ocean; }

    public Object getAsrs() { return asrs; }
    public void setAsrs(Object asrs) { this.asrs = asrs; }

    public Object getMctq() { return mctq; }
    public void setMctq(Object mctq) { this.mctq = mctq; }
}
