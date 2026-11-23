import 'package:flutter_test/flutter_test.dart';
import 'package:physics_ai_tutor/main.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  testWidgets('Physics AI Tutor App smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const PhysicsAiTutorApp());
    await tester.pumpAndSettle();

    // Verify main screen renders with Title and bottom navigation items
    expect(find.text('AI Physics Tutor'), findsOneWidget);
    expect(find.text('Tutor Chat'), findsOneWidget);
    expect(find.text('Topics'), findsOneWidget);
    expect(find.text('Past Papers'), findsOneWidget);
    expect(find.text('Knowledge'), findsOneWidget);
    expect(find.text('Settings'), findsOneWidget);
  });
}
