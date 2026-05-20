# Bluetooth Integration Guide

## Current Status

This Expo React Native app has a **complete UI and functionality** but requires additional setup for Bluetooth Classic connectivity to HC-05 modules.

## Why Bluetooth Classic Requires Bare Workflow

- **HC-05 modules** use Bluetooth Classic (not Bluetooth Low Energy/BLE)
- Expo's managed workflow doesn't support Bluetooth Classic
- You need to use **bare workflow** or **native Android development** for full HC-05 support

## Option 1: Eject to Bare Workflow (Recommended for Expo)

### Step 1: Eject from Managed Workflow

```bash
npx expo prebuild
```

This creates native `android/` and `ios/` directories.

### Step 2: Install Bluetooth Classic Library

```bash
npm install react-native-bluetooth-classic
```

### Step 3: Link the Native Module

For React Native 0.60+, auto-linking should work. If not:

```bash
cd android
./gradlew clean
cd ..
```

### Step 4: Update Android Permissions

Edit `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.BLUETOOTH" />
<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<uses-permission android:name="android.permission.BLUETOOTH_SCAN" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

### Step 5: Create Bluetooth Service

Create `services/BluetoothService.ts`:

```typescript
import RNBluetoothClassic, {
  BluetoothDevice,
} from 'react-native-bluetooth-classic';

export class BluetoothService {
  private device: BluetoothDevice | null = null;

  async scanDevices(): Promise<BluetoothDevice[]> {
    const paired = await RNBluetoothClassic.getBondedDevices();
    return paired;
  }

  async connect(address: string): Promise<boolean> {
    try {
      this.device = await RNBluetoothClassic.connectToDevice(address);
      return this.device.isConnected();
    } catch (error) {
      console.error('Connection error:', error);
      return false;
    }
  }

  async disconnect(): Promise<void> {
    if (this.device) {
      await this.device.disconnect();
      this.device = null;
    }
  }

  async sendCommand(command: string): Promise<void> {
    if (this.device && this.device.isConnected()) {
      await this.device.write(command + '\n');
    }
  }

  async setRPM(rpm: number): Promise<void> {
    await this.sendCommand(`RPM:${rpm}`);
  }

  async setCylinders(cylinders: number): Promise<void> {
    await this.sendCommand(`CYL:${cylinders}`);
  }

  async start(): Promise<void> {
    await this.sendCommand('START');
  }

  async stop(): Promise<void> {
    await this.sendCommand('STOP');
  }

  onDataReceived(callback: (data: string) => void): void {
    if (this.device) {
      this.device.onDataReceived((event) => {
        callback(event.data);
      });
    }
  }
}

export const bluetoothService = new BluetoothService();
```

### Step 6: Update Main Screen

Update `app/index.tsx` to use the Bluetooth service:

```typescript
import { bluetoothService } from '@/services/BluetoothService';

// In your component:
const [devices, setDevices] = useState<BluetoothDevice[]>([]);

const scanForDevices = async () => {
  const foundDevices = await bluetoothService.scanDevices();
  setDevices(foundDevices);
};

const connectToDevice = async (address: string) => {
  const connected = await bluetoothService.connect(address);
  setBluetoothConnected(connected);
};

// When RPM changes:
useEffect(() => {
  if (bluetoothConnected) {
    bluetoothService.setRPM(rpm);
  }
}, [rpm, bluetoothConnected]);

// When cylinders change:
useEffect(() => {
  if (bluetoothConnected) {
    bluetoothService.setCylinders(cylinders);
  }
}, [cylinders, bluetoothConnected]);

// Start/Stop:
const handleStart = async () => {
  setIsRunning(true);
  if (bluetoothConnected) {
    await bluetoothService.start();
  }
};
```

## Option 2: Native Android Development

If you need full control, create a native Android app:

1. **Use Android Studio** to create a new project
2. **Add Bluetooth permissions** to AndroidManifest.xml
3. **Implement BluetoothAdapter** and BluetoothSocket classes
4. **Create serial communication** with HC-05
5. **Port the UI** from this React Native app

### Key Android Classes

```java
BluetoothAdapter btAdapter = BluetoothAdapter.getDefaultAdapter();
BluetoothDevice device = btAdapter.getRemoteDevice(address);
BluetoothSocket socket = device.createRfcommSocketToServiceRecord(uuid);
OutputStream outStream = socket.getOutputStream();
```

## Option 3: Use BLE Module Instead

If you want to stay in Expo managed workflow:

1. **Replace HC-05 with BLE module** (HM-10, nRF52)
2. **Use `expo-bluetooth`** or `react-native-ble-plz`
3. Modify Arduino code for BLE communication

## Testing Without Hardware

The app is fully functional without Bluetooth:

- ✅ RPM control and display
- ✅ Tachometer gauge
- ✅ Signal parameter calculations
- ✅ Waveform preview
- ✅ Presets and data logging
- ⚠️ Bluetooth commands (UI shows but doesn't send)

## Commands Protocol

When Bluetooth is connected, these commands are sent:

| Command | Description | Example |
|---------|-------------|---------|
| `RPM:xxxx` | Set RPM value | `RPM:2500` |
| `CYL:x` | Set cylinder count | `CYL:4` |
| `START` | Begin signal generation | `START` |
| `STOP` | Stop signal generation | `STOP` |

## Arduino Responses

The HC-05 module will respond with:

| Response | Meaning |
|----------|---------|
| `RPM_READY` | Arduino is ready |
| `RPM_SET:xxxx` | RPM value confirmed |
| `CYL_SET:x` | Cylinder count confirmed |
| `STARTED` | Signal generation started |
| `STOPPED` | Signal generation stopped |
| `STATUS:x,xxxx,x` | Status update |

## Troubleshooting

### "Bluetooth not available"
- Ensure device has Bluetooth hardware
- Check permissions are granted
- Enable Bluetooth in device settings

### "Cannot find HC-05"
- Pair HC-05 in Android Bluetooth settings first
- HC-05 LED should be blinking
- Try scanning multiple times

### "Connection failed"
- Verify HC-05 is powered
- Check baud rate matches (9600)
- Ensure no other device is connected to HC-05

### "Commands not working"
- Check Arduino Serial Monitor for received commands
- Verify wiring is correct
- Test with Bluetooth terminal app first

## Next Steps

1. **Decide on approach**: Bare workflow vs native Android
2. **Set up development environment**
3. **Install Bluetooth libraries**
4. **Test with hardware**
5. **Deploy to physical device** (Bluetooth doesn't work in emulators)

## Resources

- [react-native-bluetooth-classic](https://github.com/kenjdavidson/react-native-bluetooth-classic)
- [Expo Prebuild Documentation](https://docs.expo.dev/workflow/prebuild/)
- [Android Bluetooth Guide](https://developer.android.com/guide/topics/connectivity/bluetooth)
- [HC-05 AT Commands](https://www.instructables.com/AT-command-mode-of-HC-05-Bluetooth-module/)
