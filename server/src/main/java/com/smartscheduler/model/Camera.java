package com.smartscheduler.model;

public class Camera {
    private boolean status = false;
    private boolean auto = false;

    public Camera() {}

    public boolean isStatus() { return status; }
    public void setStatus(boolean status) { this.status = status; }
    public boolean isAuto() { return auto; }
    public void setAuto(boolean auto) { this.auto = auto; }
}
