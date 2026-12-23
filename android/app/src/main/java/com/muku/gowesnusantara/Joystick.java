package com.muku.gowesnusantara;

import android.app.Activity;
import android.content.Context;
import android.hardware.input.InputManager;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.webkit.WebView;
import java.util.Locale;

/** Meneruskan joystick Bluetooth/USB ke game: window.__pad({b: bit tombol, a: [kiri x, y, kanan x, y, LT, RT], n: nama}). Urutan tombolnya sama dengan Gamepad API. */
class Joystick implements InputManager.InputDeviceListener {
    private final WebView web;
    private final InputManager im;
    private int tekan, hat, alat = -1;
    private final float[] ax = new float[6];
    private String nama = "Joystick";
    private boolean antre;

    Joystick(Activity a, WebView w) {
        web = w;
        im = (InputManager) a.getSystemService(Context.INPUT_SERVICE);
        im.registerInputDeviceListener(this, null);
    }

    void selesai() { im.unregisterInputDeviceListener(this); }

    private static boolean joystick(InputDevice d) {
        if (d == null) return false;
        int s = d.getSources();
        return (s & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD || (s & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK;
    }

    private static int nomor(int k) {
        switch (k) {
            case KeyEvent.KEYCODE_BUTTON_A: return 0;
            case KeyEvent.KEYCODE_BUTTON_B: return 1;
            case KeyEvent.KEYCODE_BUTTON_X: return 2;
            case KeyEvent.KEYCODE_BUTTON_Y: return 3;
            case KeyEvent.KEYCODE_BUTTON_L1: return 4;
            case KeyEvent.KEYCODE_BUTTON_R1: return 5;
            case KeyEvent.KEYCODE_BUTTON_L2: return 6;
            case KeyEvent.KEYCODE_BUTTON_R2: return 7;
            case KeyEvent.KEYCODE_BUTTON_SELECT: return 8;
            case KeyEvent.KEYCODE_BUTTON_START: return 9;
            case KeyEvent.KEYCODE_BUTTON_THUMBL: return 10;
            case KeyEvent.KEYCODE_BUTTON_THUMBR: return 11;
            case KeyEvent.KEYCODE_DPAD_UP: return 12;
            case KeyEvent.KEYCODE_DPAD_DOWN: return 13;
            case KeyEvent.KEYCODE_DPAD_LEFT: return 14;
            case KeyEvent.KEYCODE_DPAD_RIGHT: return 15;
            case KeyEvent.KEYCODE_BUTTON_MODE: return 16;
            case KeyEvent.KEYCODE_DPAD_CENTER: return 0;
            case KeyEvent.KEYCODE_BACK: return 8; // sebagian joystick mengirim Select sebagai Back
            default: return -1;
        }
    }

    /** true = sudah ditangani, jangan diteruskan ke WebView atau tombol Kembali */
    boolean tombol(KeyEvent e) {
        InputDevice d = e.getDevice();
        if (d == null || d.isVirtual() || !joystick(d)) return false;
        int n = nomor(e.getKeyCode());
        if (n < 0) return false;
        pakai(d);
        if (e.getAction() == KeyEvent.ACTION_DOWN) tekan |= 1 << n;
        else if (e.getAction() == KeyEvent.ACTION_UP) tekan &= ~(1 << n);
        kirim();
        return true;
    }

    boolean gerak(MotionEvent e) {
        if ((e.getSource() & InputDevice.SOURCE_JOYSTICK) != InputDevice.SOURCE_JOYSTICK || e.getActionMasked() != MotionEvent.ACTION_MOVE) return false;
        InputDevice d = e.getDevice();
        if (d == null) return false;
        pakai(d);
        boolean z = ada(d, MotionEvent.AXIS_Z) && ada(d, MotionEvent.AXIS_RZ);
        ax[0] = e.getAxisValue(MotionEvent.AXIS_X);
        ax[1] = e.getAxisValue(MotionEvent.AXIS_Y);
        ax[2] = e.getAxisValue(z ? MotionEvent.AXIS_Z : MotionEvent.AXIS_RX);
        ax[3] = e.getAxisValue(z ? MotionEvent.AXIS_RZ : MotionEvent.AXIS_RY);
        ax[4] = Math.max(e.getAxisValue(MotionEvent.AXIS_LTRIGGER), e.getAxisValue(MotionEvent.AXIS_BRAKE));
        ax[5] = Math.max(e.getAxisValue(MotionEvent.AXIS_RTRIGGER), e.getAxisValue(MotionEvent.AXIS_GAS));
        float hx = e.getAxisValue(MotionEvent.AXIS_HAT_X), hy = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
        hat = (hy < -0.5f ? 1 << 12 : 0) | (hy > 0.5f ? 1 << 13 : 0) | (hx < -0.5f ? 1 << 14 : 0) | (hx > 0.5f ? 1 << 15 : 0);
        kirim();
        return true;
    }

    private static boolean ada(InputDevice d, int sumbu) { return d.getMotionRange(sumbu, InputDevice.SOURCE_JOYSTICK) != null; }

    private void pakai(InputDevice d) {
        if (d.getId() == alat) return;
        alat = d.getId();
        tekan = hat = 0;
        nama = String.format(Locale.US, "%s (Vendor: %04x)", String.valueOf(d.getName()).replaceAll("[^A-Za-z0-9 ()_.-]", ""), d.getVendorId());
    }

    // paling banyak sekali tiap bingkai, berapa pun cepatnya joystick mengirim
    private void kirim() {
        if (antre) return;
        antre = true;
        web.postOnAnimation(() -> {
            antre = false;
            web.evaluateJavascript(String.format(Locale.US, "window.__pad&&__pad({b:%d,a:[%.3f,%.3f,%.3f,%.3f,%.3f,%.3f],n:'%s'})", tekan | hat, ax[0], ax[1], ax[2], ax[3], ax[4], ax[5], nama), null);
        });
    }

    @Override public void onInputDeviceAdded(int id) { }
    @Override public void onInputDeviceChanged(int id) { }
    @Override public void onInputDeviceRemoved(int id) {
        if (id != alat) return;
        alat = -1;
        tekan = hat = 0;
        java.util.Arrays.fill(ax, 0);
        web.evaluateJavascript("window.__pad&&__pad(null)", null);
    }
}
