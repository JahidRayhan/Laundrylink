import 'package:dio/dio.dart';
import '../core/constants.dart';
import '../core/secure_storage.dart';

/// A small exception type so UI code can show `e.message` directly instead
/// of unwrapping DioException's nested structure everywhere.
class ApiException implements Exception {
  final String message;
  final int? statusCode;
  ApiException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

class ApiClient {
  ApiClient._internal() {
    _dio = Dio(
      BaseOptions(
        baseUrl: AppConfig.apiBaseUrl,
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 15),
        headers: {'Content-Type': 'application/json'},
      ),
    );

    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await SecureStorage.instance.getToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          handler.next(options);
        },
        onError: (error, handler) {
          handler.next(error);
        },
      ),
    );
  }

  static final ApiClient instance = ApiClient._internal();
  late final Dio _dio;

  Dio get dio => _dio;

  /// Wraps every call so screens get a clean ApiException with the backend's
  /// actual message (matches the { success, message } shape from
  /// laundrylink-backend's error handler) instead of a raw DioException.
  Future<T> _run<T>(Future<Response> Function() request, T Function(dynamic data) onSuccess) async {
    try {
      final response = await request();
      return onSuccess(response.data);
    } on DioException catch (e) {
      final data = e.response?.data;
      final message = (data is Map && data['message'] != null)
          ? data['message'].toString()
          : 'Something went wrong. Check your connection and try again.';
      throw ApiException(message, statusCode: e.response?.statusCode);
    }
  }

  Future<T> get<T>(String path, {Map<String, dynamic>? query, T Function(dynamic data)? parser}) {
    return _run(
      () => _dio.get(path, queryParameters: query),
      (data) => parser != null ? parser(data) : data as T,
    );
  }

  Future<T> post<T>(String path, {dynamic body, T Function(dynamic data)? parser}) {
    return _run(
      () => _dio.post(path, data: body),
      (data) => parser != null ? parser(data) : data as T,
    );
  }

  Future<T> put<T>(String path, {dynamic body, T Function(dynamic data)? parser}) {
    return _run(
      () => _dio.put(path, data: body),
      (data) => parser != null ? parser(data) : data as T,
    );
  }

  Future<T> delete<T>(String path, {T Function(dynamic data)? parser}) {
    return _run(
      () => _dio.delete(path),
      (data) => parser != null ? parser(data) : data as T,
    );
  }
}
