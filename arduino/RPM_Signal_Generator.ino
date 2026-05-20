/*
 * RPM Signal Generator for Dynamometer Test Bench
 *
 * This Arduino sketch receives RPM and cylinder configuration via Bluetooth (HC-05)
 * and generates a square wave signal that simulates engine RPM pulses.
 *
 * Hardware Requirements:
 * - Arduino Uno/Nano/Mega
 * - HC-05 Bluetooth Module
 * - Output pin for square wave generation
 *
 * Connections:
 * - HC-05 TX -> Arduino RX (Pin 0) or Software Serial RX
 * - HC-05 RX -> Arduino TX (Pin 1) or Software Serial TX (through voltage divider)
 * - Signal Output -> Pin 9 (PWM capable)
 * - HC-05 VCC -> 5V
 * - HC-05 GND -> GND
 *
 * Communication Protocol:
 * Commands received via Bluetooth:
 * - RPM:xxxx (e.g., RPM:2000)
 * - CYL:x (e.g., CYL:4)
 * - START
 * - STOP
 *
 * Signal Calculation:
 * Frequency (Hz) = (RPM × Cylinders) / 120
 * Period (microseconds) = 1,000,000 / Frequency
 */

#include <SoftwareSerial.h>

// Pin Definitions
#define SIGNAL_OUTPUT_PIN 9
#define BT_RX_PIN 10
#define BT_TX_PIN 11
#define LED_PIN 13

// Bluetooth Serial
SoftwareSerial BTSerial(BT_RX_PIN, BT_TX_PIN);

// Global Variables
volatile unsigned int targetRPM = 0;
volatile unsigned int currentRPM = 0;
volatile byte cylinders = 4;
volatile bool isRunning = false;
volatile unsigned long pulsePeriod = 0;
volatile unsigned long halfPeriod = 0;

// Timing Variables
unsigned long lastPulseTime = 0;
bool pulseState = LOW;

// Input Buffer
String inputBuffer = "";

void setup() {
  // Initialize Serial Communications
  Serial.begin(9600);
  BTSerial.begin(9600);

  // Initialize Pins
  pinMode(SIGNAL_OUTPUT_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(SIGNAL_OUTPUT_PIN, LOW);
  digitalWrite(LED_PIN, LOW);

  // Welcome Message
  Serial.println("RPM Signal Generator - Ready");
  BTSerial.println("RPM_READY");

  // Blink LED to indicate ready
  for(int i = 0; i < 3; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(100);
    digitalWrite(LED_PIN, LOW);
    delay(100);
  }
}

void loop() {
  // Check for Bluetooth Commands
  while (BTSerial.available()) {
    char inChar = (char)BTSerial.read();

    if (inChar == '\n' || inChar == '\r') {
      if (inputBuffer.length() > 0) {
        processCommand(inputBuffer);
        inputBuffer = "";
      }
    } else {
      inputBuffer += inChar;
    }
  }

  // Generate Square Wave Signal
  if (isRunning && pulsePeriod > 0) {
    unsigned long currentTime = micros();

    if (currentTime - lastPulseTime >= halfPeriod) {
      pulseState = !pulseState;
      digitalWrite(SIGNAL_OUTPUT_PIN, pulseState);
      lastPulseTime = currentTime;

      // Update LED to show activity
      if (pulseState == HIGH) {
        digitalWrite(LED_PIN, HIGH);
      } else {
        digitalWrite(LED_PIN, LOW);
      }
    }
  } else {
    digitalWrite(SIGNAL_OUTPUT_PIN, LOW);
    digitalWrite(LED_PIN, LOW);
  }
}

void processCommand(String command) {
  command.trim();
  command.toUpperCase();

  Serial.print("Received: ");
  Serial.println(command);

  if (command.startsWith("RPM:")) {
    // Extract RPM value
    String rpmStr = command.substring(4);
    targetRPM = rpmStr.toInt();
    currentRPM = targetRPM;
    calculatePulsePeriod();

    Serial.print("RPM set to: ");
    Serial.println(currentRPM);
    BTSerial.print("RPM_SET:");
    BTSerial.println(currentRPM);
  }
  else if (command.startsWith("CYL:")) {
    // Extract cylinder count
    String cylStr = command.substring(4);
    int cylValue = cylStr.toInt();

    if (cylValue == 4 || cylValue == 6 || cylValue == 8) {
      cylinders = cylValue;
      calculatePulsePeriod();

      Serial.print("Cylinders set to: ");
      Serial.println(cylinders);
      BTSerial.print("CYL_SET:");
      BTSerial.println(cylinders);
    } else {
      Serial.println("Invalid cylinder count. Use 4, 6, or 8.");
      BTSerial.println("ERROR:Invalid cylinder count");
    }
  }
  else if (command == "START") {
    isRunning = true;
    lastPulseTime = micros();
    pulseState = LOW;

    Serial.println("Signal generation STARTED");
    BTSerial.println("STARTED");

    sendStatus();
  }
  else if (command == "STOP") {
    isRunning = false;
    digitalWrite(SIGNAL_OUTPUT_PIN, LOW);
    digitalWrite(LED_PIN, LOW);

    Serial.println("Signal generation STOPPED");
    BTSerial.println("STOPPED");
  }
  else if (command == "STATUS") {
    sendStatus();
  }
  else {
    Serial.println("Unknown command");
    BTSerial.println("ERROR:Unknown command");
  }
}

void calculatePulsePeriod() {
  if (currentRPM > 0 && cylinders > 0) {
    // Calculate frequency: (RPM × Cylinders) / 120
    float frequency = (float)(currentRPM * cylinders) / 120.0;

    // Calculate period in microseconds
    pulsePeriod = (unsigned long)(1000000.0 / frequency);

    // Half period for 50% duty cycle
    halfPeriod = pulsePeriod / 2;

    Serial.print("Frequency: ");
    Serial.print(frequency);
    Serial.println(" Hz");
    Serial.print("Period: ");
    Serial.print(pulsePeriod);
    Serial.println(" us");
  } else {
    pulsePeriod = 0;
    halfPeriod = 0;
  }
}

void sendStatus() {
  Serial.println("=== STATUS ===");
  Serial.print("Running: ");
  Serial.println(isRunning ? "YES" : "NO");
  Serial.print("RPM: ");
  Serial.println(currentRPM);
  Serial.print("Cylinders: ");
  Serial.println(cylinders);

  if (pulsePeriod > 0) {
    float frequency = (float)(currentRPM * cylinders) / 120.0;
    Serial.print("Frequency: ");
    Serial.print(frequency);
    Serial.println(" Hz");
    Serial.print("Period: ");
    Serial.print(pulsePeriod);
    Serial.println(" us");
  }
  Serial.println("=============");

  // Send status to Bluetooth
  BTSerial.print("STATUS:");
  BTSerial.print(isRunning ? "1" : "0");
  BTSerial.print(",");
  BTSerial.print(currentRPM);
  BTSerial.print(",");
  BTSerial.println(cylinders);
}
