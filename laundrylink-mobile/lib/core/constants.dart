/// Central place for values that differ between local dev and a real device.
///
/// IMPORTANT: "localhost" from a physical phone or emulator does NOT point at
/// your laptop. Use your machine's LAN IP (e.g. http://192.168.1.5:5000/api)
/// for a real device, or http://10.0.2.2:5000/api for the Android emulator
/// specifically (it aliases the host machine). iOS Simulator can use
/// localhost directly since it shares the host's network stack.
class AppConfig {
  AppConfig._();

  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:5000/api',
  );

  static const String currencySymbol = '৳';
}
