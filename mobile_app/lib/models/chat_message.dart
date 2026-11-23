class RagSource {
  final String id;
  final String title;
  final String snippet;

  const RagSource({
    required this.id,
    required this.title,
    required this.snippet,
  });

  factory RagSource.fromJson(Map<String, dynamic> json) {
    return RagSource(
      id: json['id'] as String? ?? '',
      title: json['title'] as String? ?? '',
      snippet: json['snippet'] as String? ?? '',
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'snippet': snippet,
      };
}

class LocalChatMessage {
  final String id;
  final String role; // 'user' | 'assistant' | 'system'
  String content;
  final List<RagSource> sources;
  final DateTime timestamp;
  bool isStreaming;

  LocalChatMessage({
    required this.id,
    required this.role,
    required this.content,
    List<RagSource>? sources,
    DateTime? timestamp,
    this.isStreaming = false,
  })  : sources = sources ?? [],
        timestamp = timestamp ?? DateTime.now();

  bool get isUser => role == 'user';
  bool get isAssistant => role == 'assistant';
  bool get isSystem => role == 'system';

  factory LocalChatMessage.fromJson(Map<String, dynamic> json) {
    return LocalChatMessage(
      id: json['id'] as String? ?? '',
      role: json['role'] as String? ?? 'user',
      content: json['content'] as String? ?? '',
      sources: (json['sources'] as List<dynamic>?)
              ?.map((e) => RagSource.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
      timestamp: json['timestamp'] != null
          ? DateTime.tryParse(json['timestamp'] as String) ?? DateTime.now()
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'role': role,
        'content': content,
        'sources': sources.map((s) => s.toJson()).toList(),
        'timestamp': timestamp.toIso8601String(),
      };
}
