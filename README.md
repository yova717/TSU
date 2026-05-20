# RPM Simulator - Dynamometer Test Bench Application

A professional cross-platform mobile application for simulating engine RPM signals for dynamometer testing. Built with React Native Expo and designed for Android devices with HC-05 Bluetooth connectivity.

![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS%20%7C%20Web-blue)
![Framework](https://img.shields.io/badge/Framework-Expo-000020)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

### Core Functionality

- **Digital RPM Display** - Real-time RPM readout from 0-8000 RPM
- **Circular Tachometer Gauge** - Animated gauge with color-coded zones
- **RPM Slider Control** - Smooth control with 100 RPM increments
- **Cylinder Configuration** - Support for 4, 6, and 8-cylinder engines
- **Signal Parameter Display** - Real-time calculation of frequency, duty cycle, pulse width, and period
- **Animated Waveform Preview** - Visual representation of square wave output
- **Start/Stop Controls** - Simple operation controls

### Advanced Features

- **Presets** - Quick access to common RPM settings (Idle, Cruise, Highway, Sport, Redline)
- **Data Logging** - Record and review test sessions
- **Bluetooth Integration** - Connect to HC-05 module (requires bare workflow)
- **Professional UI** - Futuristic automotive dashboard styling with cyan neon glow

## Screenshots

The app features:
- Dark theme with neon cyan accents
- Large circular tachometer with RPM readout
- Color-coded zones (cyan < 60%, yellow 60-80%, red > 80%)
- Real-time waveform animation
- Professional parameter displays

## Technical Details

### Signal Calculation

The application uses the standard automotive formula:

```
Frequency (Hz) = (RPM × Cylinders) / 120
```

Example calculation:
- **RPM**: 3000
- **Cylinders**: 4
- **Frequency**: (3000 × 4) / 120 = 100 Hz
- **Period**: 10 ms
- **Pulse Width** (50% duty): 5 ms

### Technology Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **UI Components**: React Native core components
- **Animation**: React Native Reanimated 4.1
- **Graphics**: React Native SVG
- **Platform**: Android 8+ (primary), iOS, Web

### Project Structure

```
├── app/
│   ├── index.tsx              # Main RPM simulator screen
│   └── _layout.tsx            # Root navigation layout
├── components/
│   ├── TachometerGauge.tsx   # Circular RPM gauge
│   └── WaveformPreview.tsx   # Animated waveform display
├── utils/
│   └── signalCalculations.ts # Signal parameter calculations
├── arduino/
│   ├── RPM_Signal_Generator.ino  # Arduino firmware
│   └── README.md              # Arduino setup guide
└── BLUETOOTH_INTEGRATION.md   # Bluetooth setup guide
```

## Installation

### Prerequisites

- Node.js 18+ and npm
- Expo CLI
- Android device or emulator (Bluetooth requires physical device)

### Setup

1. **Clone the repository**
   ```bash
   cd project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Run on device**
   - Scan QR code with Expo Go app (Android/iOS)
   - Press 'a' for Android emulator
   - Press 'w' for web browser

## Usage

### Basic Operation

1. **Select Cylinder Configuration** - Tap 4 CYL, 6 CYL, or 8 CYL button
2. **Set RPM** - Use slider to adjust from 0-8000 RPM
3. **Review Parameters** - Check frequency, duty cycle, pulse width, and period
4. **Start Signal** - Tap START button to begin waveform generation
5. **Stop Signal** - Tap STOP button to end generation

### Using Presets

1. Tap **Presets** button
2. Select from:
   - **Idle**: 800 RPM
   - **Cruise**: 2500 RPM
   - **Highway**: 3500 RPM
   - **Sport**: 5000 RPM
   - **Redline**: 7000 RPM

### Data Logging

1. Tap **Data Log** button to view recorded sessions
2. Each START command creates a log entry
3. Tap **Clear** to remove all log entries

## Bluetooth Integration

The app includes UI for Bluetooth connectivity but requires additional setup:

### For HC-05 Bluetooth Classic

HC-05 modules use Bluetooth Classic (not BLE), which requires:
- Ejecting to bare workflow with `npx expo prebuild`
- Installing `react-native-bluetooth-classic`
- Adding Android permissions

**See [BLUETOOTH_INTEGRATION.md](./BLUETOOTH_INTEGRATION.md) for complete setup instructions.**

### Communication Protocol

When connected, the app sends these commands to Arduino:

```
RPM:2500    # Set RPM to 2500
CYL:4       # Set 4 cylinders
START       # Begin signal generation
STOP        # Stop signal generation
```

## Arduino Setup

### Hardware Requirements

- Arduino Uno/Nano/Mega
- HC-05 Bluetooth module
- Connecting wires
- Voltage divider (resistors for HC-05 RX)

### Installation

1. Open `arduino/RPM_Signal_Generator.ino` in Arduino IDE
2. Upload to your Arduino board
3. Connect HC-05 module as per wiring diagram
4. Test with Serial Monitor (9600 baud)

**See [arduino/README.md](./arduino/README.md) for complete Arduino setup guide.**

### Signal Output

- **Pin**: 9 (digital)
- **Type**: Square wave (50% duty cycle)
- **Voltage**: 5V
- **Frequency Range**: 0-533 Hz

## Development

### Running in Development

```bash
npm run dev        # Start Expo dev server
npm run build:web  # Build for web
npm run typecheck  # Run TypeScript checks
npm run lint       # Run ESLint
```

### Building for Production

#### Web
```bash
npm run build:web
```

#### Android APK (requires EAS)
```bash
npx eas build --platform android
```

## Testing

### Without Hardware

The app is fully functional without Bluetooth or Arduino:
- All UI elements work
- Signal calculations are accurate
- Waveform preview animates correctly
- Presets and logging work

### With Hardware

1. Upload Arduino code to board
2. Connect HC-05 module
3. Eject to bare workflow
4. Install Bluetooth library
5. Pair HC-05 in Android settings
6. Connect via app
7. Test RPM signals with oscilloscope/multimeter

## Troubleshooting

### App Issues

**Waveform not animating**
- Check if signal is started (tap START)
- Verify RPM is greater than 0
- Ensure cylinders are selected

**Slider not working**
- Check device supports touch input
- Try restarting the app

### Arduino Issues

**No signal output**
- Check Arduino has power
- Verify Pin 9 output with multimeter
- Send STATUS command via Serial Monitor

**Bluetooth not connecting**
- Pair HC-05 in Android Bluetooth settings first
- Check HC-05 LED is blinking
- Verify wiring and voltage divider

### Build Issues

**Type errors**
- Run `npm run typecheck` to identify issues
- Ensure all dependencies are installed

**Module not found**
- Delete `node_modules` and run `npm install`
- Clear Metro bundler cache with `npx expo start -c`

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Safety and Compliance

- Use appropriate voltage levels for your equipment
- Isolate circuits when connecting to sensitive equipment
- Follow electrical safety guidelines
- Check local regulations for RF emissions

## License

This project is provided as-is for educational and testing purposes.

## Support

For issues, questions, or contributions:
- Check troubleshooting section
- Review documentation in `/arduino` and root directory
- Test with provided example configurations

## Acknowledgments

- Designed for professional dynamometer testing
- Uses industry-standard RPM calculation formulas
- Compatible with most automotive test equipment

---

**Built with React Native Expo** | **Designed for Dynamometer Testing** | **Professional Grade UI**
