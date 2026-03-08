const SERVICE_UUIDS = [
  '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
  '0000ffe0-0000-1000-8000-00805f9b34fb',
  '0000fff0-0000-1000-8000-00805f9b34fb'
];

export class BluetoothService {
  private device: BluetoothDevice | null = null;
  private server: BluetoothRemoteGATTServer | null = null;

  async disconnect() {
    if (this.server && this.server.connected) {
      this.server.disconnect();
    }
    this.device = null;
    this.server = null;
  }

  async requestDevice() {
    if (!navigator.bluetooth) throw new Error('Web Bluetooth not supported');
    this.device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: SERVICE_UUIDS
    });
    return this.device;
  }

  async connect() {
    if (!this.device) throw new Error('No device selected');
    if (!this.device.gatt) throw new Error('GATT is not supported on this device');
    this.server = await this.device.gatt.connect();
    return this.server;
  }

  async findService() {
    if (!this.server) throw new Error('Not connected');
    for (const uuid of SERVICE_UUIDS) {
      try {
        return await this.server.getPrimaryService(uuid);
      } catch (e) { continue; }
    }
    const services = await this.server.getPrimaryServices();
    if (services.length > 0) return services[0];
    throw new Error('No suitable service found');
  }

  async findCharacteristic(service: BluetoothRemoteGATTService, mode: 'write' | 'notify') {
    const chars = await service.getCharacteristics();
    if (mode === 'notify') {
      return chars.find(c => c.properties.notify || c.properties.indicate);
    }
    return chars.find(c => c.properties.write || c.properties.writeWithoutResponse);
  }

  encode(data: string): Uint8Array {
    return new TextEncoder().encode(data);
  }

  decode(data: DataView): string {
    return new TextDecoder().decode(data);
  }
}