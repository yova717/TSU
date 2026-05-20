import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import Slider from '@react-native-community/slider';
import TachometerGauge from '@/components/TachometerGauge';
import WaveformPreview from '@/components/WaveformPreview';
import {
  calculateSignalParameters,
  defaultPresets,
  createLogEntry,
  type SignalParameters,
  type Preset,
  type DataLogEntry,
} from '@/utils/signalCalculations';
import { Play, Square, Settings, Save, Database, Bluetooth } from 'lucide-react-native';

export default function RPMSimulator() {
  const [rpm, setRpm] = useState(0);
  const [cylinders, setCylinders] = useState(4);
  const [isRunning, setIsRunning] = useState(false);
  const [signalParams, setSignalParams] = useState<SignalParameters>(
    calculateSignalParameters(0, 4)
  );
  const [showSettings, setShowSettings] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [showDataLog, setShowDataLog] = useState(false);
  const [dataLog, setDataLog] = useState<DataLogEntry[]>([]);
  const [bluetoothConnected, setBluetoothConnected] = useState(false);
  const [presets, setPresets] = useState<Preset[]>(defaultPresets);

  useEffect(() => {
    const params = calculateSignalParameters(rpm, cylinders);
    setSignalParams(params);
  }, [rpm, cylinders]);

  const handleStart = () => {
    setIsRunning(true);
    const logEntry = createLogEntry(rpm, cylinders, signalParams);
    setDataLog((prev) => [...prev, logEntry]);
  };

  const handleStop = () => {
    setIsRunning(false);
  };

  const applyPreset = (preset: Preset) => {
    setRpm(preset.rpm);
    setCylinders(preset.cylinders);
    setShowPresets(false);
  };

  const clearDataLog = () => {
    Alert.alert('Clear Data Log', 'Are you sure you want to clear all logged data?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => setDataLog([]),
      },
    ]);
  };

  const CylinderButton = ({ value }: { value: number }) => (
    <TouchableOpacity
      style={[styles.cylinderButton, cylinders === value && styles.cylinderButtonActive]}
      onPress={() => setCylinders(value)}
    >
      <Text
        style={[styles.cylinderButtonText, cylinders === value && styles.cylinderButtonTextActive]}
      >
        {value} CYL
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>RPM SIMULATOR</Text>
        <TouchableOpacity
          style={[styles.bluetoothButton, bluetoothConnected && styles.bluetoothConnected]}
          onPress={() => Alert.alert('Bluetooth', 'Requires bare workflow for HC-05 connectivity')}
        >
          <Bluetooth size={20} color={bluetoothConnected ? '#00FF00' : '#00FFFF'} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.gaugeContainer}>
          <TachometerGauge rpm={rpm} maxRpm={8000} />
        </View>

        <View style={styles.cylinderContainer}>
          <Text style={styles.sectionLabel}>ENGINE CONFIGURATION</Text>
          <View style={styles.cylinderButtons}>
            <CylinderButton value={4} />
            <CylinderButton value={6} />
            <CylinderButton value={8} />
          </View>
        </View>

        <View style={styles.sliderContainer}>
          <Text style={styles.sectionLabel}>RPM CONTROL</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={8000}
            step={100}
            value={rpm}
            onValueChange={setRpm}
            minimumTrackTintColor="#00FFFF"
            maximumTrackTintColor="#1a2332"
            thumbTintColor="#00FFFF"
          />
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabel}>0</Text>
            <Text style={styles.sliderLabel}>8000</Text>
          </View>
        </View>

        <View style={styles.parametersContainer}>
          <Text style={styles.sectionLabel}>SIGNAL PARAMETERS</Text>
          <View style={styles.parametersGrid}>
            <View style={styles.parameterCard}>
              <Text style={styles.parameterLabel}>Frequency</Text>
              <Text style={styles.parameterValue}>{signalParams.frequency.toFixed(2)} Hz</Text>
            </View>
            <View style={styles.parameterCard}>
              <Text style={styles.parameterLabel}>Duty Cycle</Text>
              <Text style={styles.parameterValue}>{signalParams.dutyCycle}%</Text>
            </View>
            <View style={styles.parameterCard}>
              <Text style={styles.parameterLabel}>Pulse Width</Text>
              <Text style={styles.parameterValue}>{signalParams.pulseWidth.toFixed(2)} ms</Text>
            </View>
            <View style={styles.parameterCard}>
              <Text style={styles.parameterLabel}>Period</Text>
              <Text style={styles.parameterValue}>{signalParams.period.toFixed(2)} ms</Text>
            </View>
          </View>
        </View>

        <View style={styles.waveformContainer}>
          <Text style={styles.sectionLabel}>WAVEFORM PREVIEW</Text>
          <WaveformPreview
            frequency={signalParams.frequency}
            dutyCycle={signalParams.dutyCycle}
            isRunning={isRunning}
          />
        </View>

        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={[styles.controlButton, styles.startButton, isRunning && styles.buttonDisabled]}
            onPress={handleStart}
            disabled={isRunning}
          >
            <Play size={24} color="#000" fill="#000" />
            <Text style={styles.controlButtonText}>START</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, styles.stopButton, !isRunning && styles.buttonDisabled]}
            onPress={handleStop}
            disabled={!isRunning}
          >
            <Square size={24} color="#000" fill="#000" />
            <Text style={styles.controlButtonText}>STOP</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.toolsContainer}>
          <TouchableOpacity
            style={styles.toolButton}
            onPress={() => setShowPresets(true)}
          >
            <Save size={20} color="#00FFFF" />
            <Text style={styles.toolButtonText}>Presets</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolButton}
            onPress={() => setShowDataLog(true)}
          >
            <Database size={20} color="#00FFFF" />
            <Text style={styles.toolButtonText}>Data Log</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolButton}
            onPress={() => setShowSettings(true)}
          >
            <Settings size={20} color="#00FFFF" />
            <Text style={styles.toolButtonText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={showPresets} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>PRESETS</Text>
            {presets.map((preset, index) => (
              <TouchableOpacity
                key={index}
                style={styles.presetItem}
                onPress={() => applyPreset(preset)}
              >
                <Text style={styles.presetName}>{preset.name}</Text>
                <Text style={styles.presetDetails}>
                  {preset.rpm} RPM • {preset.cylinders} CYL
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowPresets(false)}
            >
              <Text style={styles.modalCloseButtonText}>CLOSE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showDataLog} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>DATA LOG</Text>
              <TouchableOpacity onPress={clearDataLog}>
                <Text style={styles.clearButton}>Clear</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.logScroll}>
              {dataLog.length === 0 ? (
                <Text style={styles.emptyLog}>No data logged yet</Text>
              ) : (
                dataLog.map((entry, index) => (
                  <View key={index} style={styles.logEntry}>
                    <Text style={styles.logTime}>
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </Text>
                    <Text style={styles.logData}>
                      {entry.rpm} RPM • {entry.cylinders} CYL • {entry.frequency.toFixed(2)} Hz
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowDataLog(false)}
            >
              <Text style={styles.modalCloseButtonText}>CLOSE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showSettings} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>SETTINGS</Text>
            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Max RPM</Text>
              <Text style={styles.settingValue}>8000</Text>
            </View>
            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Default Duty Cycle</Text>
              <Text style={styles.settingValue}>50%</Text>
            </View>
            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Bluetooth Protocol</Text>
              <Text style={styles.settingValue}>HC-05 Serial</Text>
            </View>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowSettings(false)}
            >
              <Text style={styles.modalCloseButtonText}>CLOSE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a1628',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#0d1929',
    borderBottomWidth: 2,
    borderBottomColor: '#00FFFF33',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00FFFF',
    letterSpacing: 2,
    textShadowColor: '#00FFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  bluetoothButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1a2332',
    borderWidth: 2,
    borderColor: '#00FFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bluetoothConnected: {
    borderColor: '#00FF00',
  },
  scrollView: {
    flex: 1,
  },
  gaugeContainer: {
    padding: 20,
    alignItems: 'center',
  },
  cylinderContainer: {
    padding: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#00FFFF',
    letterSpacing: 2,
    marginBottom: 12,
  },
  cylinderButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cylinderButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#1a2332',
    borderWidth: 2,
    borderColor: '#334455',
    alignItems: 'center',
  },
  cylinderButtonActive: {
    backgroundColor: '#00FFFF22',
    borderColor: '#00FFFF',
  },
  cylinderButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#667788',
  },
  cylinderButtonTextActive: {
    color: '#00FFFF',
  },
  sliderContainer: {
    padding: 20,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  sliderLabel: {
    fontSize: 12,
    color: '#667788',
  },
  parametersContainer: {
    padding: 20,
  },
  parametersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  parameterCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    backgroundColor: '#1a2332',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00FFFF33',
  },
  parameterLabel: {
    fontSize: 10,
    color: '#667788',
    marginBottom: 4,
    letterSpacing: 1,
  },
  parameterValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00FFFF',
  },
  waveformContainer: {
    padding: 20,
  },
  controlsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  controlButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 12,
    gap: 8,
  },
  startButton: {
    backgroundColor: '#00FFFF',
  },
  stopButton: {
    backgroundColor: '#FF3333',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  controlButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    letterSpacing: 1,
  },
  toolsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    paddingBottom: 40,
  },
  toolButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#1a2332',
    borderWidth: 1,
    borderColor: '#00FFFF33',
    gap: 8,
  },
  toolButtonText: {
    fontSize: 10,
    color: '#00FFFF',
    letterSpacing: 1,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  modalContent: {
    backgroundColor: '#0d1929',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: '#00FFFF33',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00FFFF',
    letterSpacing: 2,
  },
  clearButton: {
    fontSize: 14,
    color: '#FF3333',
    fontWeight: 'bold',
  },
  presetItem: {
    padding: 16,
    backgroundColor: '#1a2332',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#00FFFF33',
  },
  presetName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00FFFF',
    marginBottom: 4,
  },
  presetDetails: {
    fontSize: 12,
    color: '#667788',
  },
  logScroll: {
    maxHeight: 400,
  },
  emptyLog: {
    textAlign: 'center',
    color: '#667788',
    fontSize: 14,
    paddingVertical: 40,
  },
  logEntry: {
    padding: 12,
    backgroundColor: '#1a2332',
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#00FFFF',
  },
  logTime: {
    fontSize: 12,
    color: '#00FFFF',
    marginBottom: 4,
  },
  logData: {
    fontSize: 14,
    color: '#fff',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#1a2332',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#00FFFF33',
  },
  settingLabel: {
    fontSize: 14,
    color: '#fff',
  },
  settingValue: {
    fontSize: 14,
    color: '#00FFFF',
    fontWeight: 'bold',
  },
  modalCloseButton: {
    marginTop: 16,
    paddingVertical: 16,
    backgroundColor: '#00FFFF',
    borderRadius: 12,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    letterSpacing: 1,
  },
});
