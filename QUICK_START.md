# Quick Start Guide

Get your RPM Simulator running in 5 minutes!

## For Testing the App (No Hardware Needed)

### 1. Start the App

The development server is already running. Open it on your device:

- **Android/iOS**: Scan the QR code with Expo Go app
- **Web**: Open the provided URL in your browser

### 2. Use the Simulator

1. **Set Cylinders**: Tap "4 CYL", "6 CYL", or "8 CYL"
2. **Adjust RPM**: Move the slider (0-8000 RPM)
3. **Watch the Gauge**: See the tachometer needle move
4. **View Parameters**: Check frequency, duty cycle, pulse width
5. **Start Signal**: Tap the cyan "START" button
6. **See Waveform**: Watch the animated square wave

### 3. Try Features

- **Presets**: Tap "Presets" button → Select "Cruise" or "Sport"
- **Data Log**: Tap "Data Log" to see recorded sessions
- **Settings**: Tap "Settings" to view configuration

**That's it!** The app is fully functional without any hardware.

## For Hardware Integration

### Arduino Setup (15 minutes)

1. **Hardware Needed**:
   - Arduino Uno/Nano
   - HC-05 Bluetooth module
   - Jumper wires
   - 2 resistors (1kΩ and 2kΩ)

2. **Wiring**:
   ```
   HC-05 TX  → Arduino Pin 10
   HC-05 RX  → Arduino Pin 11 (through voltage divider)
   HC-05 VCC → 5V
   HC-05 GND → GND
   Signal    → Pin 9 (output)
   ```

3. **Upload Code**:
   - Open `arduino/RPM_Signal_Generator.ino`
   - Select your board and port
   - Click Upload

4. **Test**:
   - Open Serial Monitor (9600 baud)
   - Type: `RPM:2000` and press Enter
   - Type: `CYL:4` and press Enter
   - Type: `START` and press Enter
   - Check Pin 9 with LED or multimeter

### Bluetooth Connection (Bare Workflow Required)

**Note**: HC-05 requires ejecting from Expo managed workflow.

1. **Eject to Bare Workflow**:
   ```bash
   npx expo prebuild
   ```

2. **Install Bluetooth Library**:
   ```bash
   npm install react-native-bluetooth-classic
   ```

3. **Pair HC-05**:
   - Go to Android Bluetooth settings
   - Scan for devices
   - Pair with "HC-05" (password: 1234 or 0000)

4. **Connect in App**:
   - Tap Bluetooth icon in app header
   - Select HC-05 from list
   - Icon turns green when connected

**For complete setup, see [BLUETOOTH_INTEGRATION.md](./BLUETOOTH_INTEGRATION.md)**

## Common Issues

### App won't load
→ Check internet connection, restart Expo server

### Slider not moving
→ Try on physical device instead of emulator

### Bluetooth button doesn't work
→ This is expected in managed workflow. See BLUETOOTH_INTEGRATION.md

### Arduino not responding
→ Check Serial Monitor, verify baud rate is 9600

## What's Working Right Now

✅ Full UI with automotive styling
✅ RPM control (0-8000)
✅ Tachometer gauge
✅ Signal calculations
✅ Waveform animation
✅ Presets and data logging
✅ Arduino code (ready to upload)
⚠️ Bluetooth (requires bare workflow setup)

## Next Steps

1. **Test the UI**: Play with RPM and cylinder settings
2. **Try Presets**: See how different RPM values look
3. **Check Calculations**: Verify signal parameters are correct
4. **Arduino (Optional)**: Upload code and test with hardware
5. **Bluetooth (Advanced)**: Follow bare workflow setup if needed

## Need Help?

- **Arduino Issues**: See `arduino/README.md`
- **Bluetooth Setup**: See `BLUETOOTH_INTEGRATION.md`
- **Full Documentation**: See main `README.md`

---

**Enjoy your RPM Simulator!** 🚗💨
