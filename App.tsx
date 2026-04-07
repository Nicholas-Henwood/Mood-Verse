import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

type Mood = 'Great' | 'Good' | 'Okay' | 'Low';

type MoodEntry = {
  id: string;
  mood: Mood;
  note: string;
  createdAt: string;
};

const MOODS: Mood[] = ['Great', 'Good', 'Okay', 'Low'];

function App() {
  const [selectedMood, setSelectedMood] = useState<Mood>('Good');
  const [note, setNote] = useState('');
  const [entries, setEntries] = useState<MoodEntry[]>([]);

  const canSave = note.trim().length > 0;

  const stats = useMemo(() => {
    const total = entries.length;
    const greatDays = entries.filter(item => item.mood === 'Great').length;
    return { total, greatDays };
  }, [entries]);

  const saveEntry = () => {
    if (!canSave) {
      return;
    }

    const newEntry: MoodEntry = {
      id: `${Date.now()}`,
      mood: selectedMood,
      note: note.trim(),
      createdAt: new Date().toLocaleString(),
    };

    setEntries(previous => [newEntry, ...previous]);
    setNote('');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#f7f4ec" />

        <View style={styles.container}>
          <Text style={styles.title}>MoodVerse</Text>
          <Text style={styles.subtitle}>Track how you feel each day.</Text>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>How are you feeling now?</Text>
            <View style={styles.moodRow}>
              {MOODS.map(mood => (
                <Pressable
                  key={mood}
                  onPress={() => setSelectedMood(mood)}
                  style={[
                    styles.moodChip,
                    selectedMood === mood && styles.moodChipSelected,
                  ]}>
                  <Text
                    style={[
                      styles.moodChipText,
                      selectedMood === mood && styles.moodChipTextSelected,
                    ]}>
                    {mood}
                  </Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              value={note}
              onChangeText={setNote}
              multiline
              placeholder="Write a short note about your day"
              placeholderTextColor="#7d776a"
              style={styles.input}
              testID="mood-note-input"
            />

            <Pressable
              onPress={saveEntry}
              disabled={!canSave}
              style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
              testID="save-entry-button">
              <Text style={styles.saveButtonText}>Save Entry</Text>
            </Pressable>
          </View>

          <View style={styles.statsRow}>
            <Text style={styles.statText}>Entries: {stats.total}</Text>
            <Text style={styles.statText}>Great days: {stats.greatDays}</Text>
          </View>

          <FlatList
            data={entries}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No entries yet. Add your first one.</Text>
            }
            renderItem={({ item }) => (
              <View style={styles.entryCard}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryMood}>{item.mood}</Text>
                  <Text style={styles.entryDate}>{item.createdAt}</Text>
                </View>
                <Text style={styles.entryNote}>{item.note}</Text>
              </View>
            )}
          />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f7f4ec',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2d2a24',
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 14,
    fontSize: 14,
    color: '#5a5549',
  },
  card: {
    backgroundColor: '#fffdf8',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5dcc8',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2d2a24',
    marginBottom: 10,
  },
  moodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  moodChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#efe8d8',
  },
  moodChipSelected: {
    backgroundColor: '#29443d',
  },
  moodChipText: {
    color: '#2d2a24',
    fontWeight: '600',
  },
  moodChipTextSelected: {
    color: '#f8f5ee',
  },
  input: {
    marginTop: 12,
    minHeight: 88,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dfd6c2',
    padding: 12,
    textAlignVertical: 'top',
    color: '#2d2a24',
    backgroundColor: '#ffffff',
  },
  saveButton: {
    marginTop: 12,
    backgroundColor: '#1f6f5f',
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 11,
  },
  saveButtonDisabled: {
    opacity: 0.45,
  },
  saveButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  statsRow: {
    marginTop: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 13,
    color: '#5a5549',
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 20,
    gap: 10,
  },
  emptyText: {
    marginTop: 24,
    textAlign: 'center',
    color: '#756f61',
  },
  entryCard: {
    backgroundColor: '#fffdf8',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5dcc8',
    padding: 12,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  entryMood: {
    fontWeight: '800',
    color: '#2d2a24',
  },
  entryDate: {
    color: '#7d776a',
    fontSize: 12,
  },
  entryNote: {
    color: '#2d2a24',
    lineHeight: 20,
  },
});

export default App;
