# RPM Signal Generator - Arduino Code

This Arduino sketch generates square wave signals that simulate engine RPM for dynamometer testing.

## Hardware Requirements

- **Arduino Board**: Uno, Nano, or Mega
- **Bluetooth Module**: HC-05
- **Connections**:
  - HC-05 TX → Arduino Pin 10 (Software Serial RX)
  - HC-05 RX → Arduino Pin 11 (Software Serial TX) **through voltage divider (5V to 3.3V)**
  - Signal Output → Arduino Pin 9 (Square wave output)
  - HC-05 VCC → 5V
  - HC-05 GND → GND
  - LED → Pin 13 (built-in, indicates activity)

## Voltage Divider for HC-05 RX

HC-05 operates at 3.3V logic, so you need a voltage divider:

```
Arduino TX (Pin 11) → [1kΩ] → HC-05 RX
                              ↓
                          [2kΩ] → GND
```

## Installation

1. Open Arduino IDE
2. Load the `RPM_Signal_Generator.ino` sketch
3. Select your Arduino board from Tools → Board
4. Select the correct COM port from Tools → Port
5. Click Upload

## Configuration

### HC-05 Bluetooth Module Setup

Before using, configure the HC-05 module (if needed):

1. Enter AT command mode (disconnect from Arduino, press button on HC-05)
2. Connect HC-05 to USB-Serial adapter
3. Send these AT commands:
   - `AT` - Test (should reply OK)
   - `AT+NAME=RPM_SIM` - Set device name
   - `AT+UART=9600,0,0` - Set baud rate to 9600
   - `AT+PSWD=1234` - Set pairing password

## Communication Protocol

The Arduino accepts these commands via Bluetooth:

### Set RPM
```
RPM:2000
```
Sets target RPM to 2000. Valid range: 0-8000

### Set Cylinders
```
CYL:4
```
Sets cylinder count. Valid values: 4, 6, or 8

### Start Signal Generation
```
START
```
Begins generating the square wave signal

### Stop Signal Generation
```
STOP
```
Stops generating the square wave signal

### Request Status
```
STATUS
```
Returns current configuration and state

## Signal Calculation

The signal is calculated using:

**Frequency (Hz) = (RPM × Cylinders) / 120**

Example:
- RPM: 3000
- Cylinders: 4
- Frequency: (3000 × 4) / 120 = 100 Hz
- Period: 10 ms
- Pulse Width (50% duty): 5 ms

## Output Signal

- **Pin**: 9 (digital output)
- **Duty Cycle**: 50% (square wave)
- **Voltage**: 5V (Arduino logic level)
- **Frequency Range**: 0 - 533 Hz (0 - 8000 RPM on 4-cyl)

## LED Indicators

- **Pin 13 (built-in LED)**:
  - Blinks 3 times on startup (ready)
  - Flashes in sync with output pulses when running

## Testing

### Using Serial Monitor

1. Open Arduino Serial Monitor (115200 baud)
2. Send commands directly:
   ```
   RPM:2000
   CYL:4
   START
   STATUS
   STOP
   ```

### Using Bluetooth

1. Pair with HC-05 (default password: 1234 or 0000)
2. Connect using Bluetooth serial terminal app
3. Send the same commands

## Troubleshooting

### No Bluetooth Connection
- Check HC-05 LED is blinking
- Verify voltage divider on RX pin
- Check baud rate matches (9600)

### No Signal Output
- Verify signal is running (send STATUS command)
- Check RPM and cylinder values are set
- Use multimeter/oscilloscope on Pin 9

### Incorrect Frequency
- Verify formula: (RPM × CYL) / 120
- Check cylinder count is correct
- Ensure RPM value is as expected

## Advanced Usage

### Connecting to Oscilloscope

Connect oscilloscope probe to Pin 9 and GND to verify:
- Frequency matches calculated value
- Duty cycle is approximately 50%
- Signal is clean square wave

### External Signal Conditioning

For use with automotive ECUs or other equipment:
- Add level shifter if 3.3V signal needed
- Add optocoupler for isolation
- Add RC filter for smoothing (if needed)

## Safety Notes

- Use appropriate voltage levels for your equipment
- Isolate circuits when connecting to sensitive equipment
- Never exceed input voltage ratings
- Double-check connections before powering on

## License

This code is provided as-is for educational and testing purposes.
