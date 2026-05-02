import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

type Verse = {
  reference: string;
  text: string;
};

type Mood = 'Angry' | 'Sad' | 'Happy' | 'Confused' | 'Lazy';

type ScreenState =
  | { type: 'home' }
  | { type: 'mood'; mood: Mood }
  | { type: 'favorites' };

const APP_SOURCE = 'King James Version (KJV, Public Domain)';
const FAVORITES_STORAGE_KEY = 'moodBibleFavoritesV1';
const DAILY_VERSE_COUNT = 5;

const moodData: Record<Mood, { emoji: string; verses: Verse[] }> = {
  Angry: {
    emoji: '😡',
    verses: [
      { reference: 'James 1:19', text: 'Let every man be swift to hear, slow to speak, slow to wrath.' },
      { reference: 'Proverbs 15:1', text: 'A soft answer turneth away wrath: but grievous words stir up anger.' },
      { reference: 'Ephesians 4:26', text: 'Be ye angry, and sin not: let not the sun go down upon your wrath.' },
      { reference: 'Proverbs 16:32', text: 'He that is slow to anger is better than the mighty; and he that ruleth his spirit than he that taketh a city.' },
      { reference: 'Ecclesiastes 7:9', text: 'Be not hasty in thy spirit to be angry: for anger resteth in the bosom of fools.' },
      { reference: 'Colossians 3:8', text: 'But now ye also put off all these; anger, wrath, malice, blasphemy, filthy communication out of your mouth.' },
      { reference: 'Proverbs 29:11', text: 'A fool uttereth all his mind: but a wise man keepeth it in till afterwards.' },
    ],
  },
  Sad: {
    emoji: '😢',
    verses: [
      { reference: 'Psalm 34:18', text: 'The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.' },
      { reference: 'Revelation 21:4', text: 'And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain.' },
      { reference: 'Matthew 5:4', text: 'Blessed are they that mourn: for they shall be comforted.' },
      { reference: 'Psalm 147:3', text: 'He healeth the broken in heart, and bindeth up their wounds.' },
      { reference: '2 Corinthians 1:3-4', text: 'Blessed be God, even the Father of our Lord Jesus Christ, the Father of mercies, and the God of all comfort; Who comforteth us in all our tribulation.' },
      { reference: 'John 14:27', text: 'Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you.' },
      { reference: 'Lamentations 3:22-23', text: "It is of the LORD'S mercies that we are not consumed, because his compassions fail not. They are new every morning." },
    ],
  },
  Happy: {
    emoji: '😊',
    verses: [
      { reference: 'Philippians 4:4', text: 'Rejoice in the Lord alway: and again I say, Rejoice.' },
      { reference: 'Psalm 118:24', text: 'This is the day which the LORD hath made; we will rejoice and be glad in it.' },
      { reference: 'John 15:11', text: 'These things have I spoken unto you, that my joy might remain in you, and that your joy might be full.' },
      { reference: 'Nehemiah 8:10', text: 'The joy of the LORD is your strength.' },
      { reference: 'Romans 15:13', text: 'Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope.' },
      { reference: 'Psalm 16:11', text: 'In thy presence is fulness of joy; at thy right hand there are pleasures for evermore.' },
      { reference: '1 Thessalonians 5:16', text: 'Rejoice evermore.' },
    ],
  },
  Confused: {
    emoji: '🤔',
    verses: [
      { reference: 'Proverbs 3:5-6', text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.' },
      { reference: '1 Corinthians 14:33', text: 'For God is not the author of confusion, but of peace.' },
      { reference: 'Psalm 32:8', text: 'I will instruct thee and teach thee in the way which thou shalt go: I will guide thee with mine eye.' },
      { reference: 'James 1:5', text: 'If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.' },
      { reference: 'Isaiah 30:21', text: 'And thine ears shall hear a word behind thee, saying, This is the way, walk ye in it.' },
      { reference: 'John 16:13', text: 'Howbeit when he, the Spirit of truth, is come, he will guide you into all truth.' },
      { reference: 'Psalm 119:105', text: 'Thy word is a lamp unto my feet, and a light unto my path.' },
    ],
  },
  Lazy: {
    emoji: '😴',
    verses: [
      { reference: 'Isaiah 40:31', text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles.' },
      { reference: 'Philippians 4:13', text: 'I can do all things through Christ which strengtheneth me.' },
      { reference: '2 Thessalonians 3:13', text: 'Be not weary in well doing.' },
      { reference: 'Galatians 6:9', text: 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.' },
      { reference: 'Colossians 3:23', text: 'And whatsoever ye do, do it heartily, as to the Lord, and not unto men.' },
      { reference: 'Hebrews 12:1', text: 'Let us run with patience the race that is set before us.' },
      { reference: 'Joshua 1:9', text: 'Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee.' },
    ],
  },
};

const moodOrder: Mood[] = ['Angry', 'Sad', 'Happy', 'Confused', 'Lazy'];

function getDayNumber() {
  const now = new Date();
  const localMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor(localMidnight.getTime() / 86400000);
}

function hashString(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 2147483647;
  }

  return hash;
}

function createSeededRandom(seed: number) {
  return () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
}

function shuffleWithSeed(items: Verse[], seed: number) {
  const shuffled = [...items];
  const random = createSeededRandom(seed);

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

function getVerseId(verse: Verse) {
  return `${verse.reference}|${verse.text}`;
}

function getDailyVersesForMood(mood: Mood) {
  const allVerses = moodData[mood].verses;

  if (allVerses.length <= DAILY_VERSE_COUNT) {
    return [...allVerses];
  }

  const seed = getDayNumber() + hashString(mood);
  return shuffleWithSeed(allVerses, seed).slice(0, DAILY_VERSE_COUNT);
}

function App() {
  const [screen, setScreen] = useState<ScreenState>({ type: 'home' });
  const [verseIndex, setVerseIndex] = useState(0);
  const [favorites, setFavorites] = useState<Verse[]>([]);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);
  const [turningVerse, setTurningVerse] = useState<Verse | null>(null);
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev'>('next');
  const pageTurn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const rawValue = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
        if (rawValue) {
          setFavorites(JSON.parse(rawValue) as Verse[]);
        }
      } finally {
        setFavoritesLoaded(true);
      }
    };

    loadFavorites();
  }, []);

  const activeVerses = useMemo(() => {
    if (screen.type === 'favorites') {
      return favorites;
    }

    if (screen.type === 'mood') {
      return getDailyVersesForMood(screen.mood);
    }

    return [];
  }, [favorites, screen]);

  useEffect(() => {
    if (activeVerses.length === 0) {
      setVerseIndex(0);
      return;
    }

    if (verseIndex >= activeVerses.length) {
      setVerseIndex(0);
    }
  }, [activeVerses, verseIndex]);

  const currentVerse = activeVerses[verseIndex];
  const currentVerseId = currentVerse ? getVerseId(currentVerse) : null;
  const currentVerseIsFavorite = currentVerseId
    ? favorites.some(favorite => getVerseId(favorite) === currentVerseId)
    : false;

  const title =
    screen.type === 'home'
      ? 'How are you feeling today?'
      : screen.type === 'favorites'
        ? 'Favorite Verses'
        : `${screen.mood} - Daily Bible Verses`;

  const subtitle =
    screen.type === 'home'
      ? 'Choose an emotion and receive Bible verses to page through.'
      : screen.type === 'favorites'
        ? 'Saved verses you can return to anytime.'
        : "Page through today's selected verses for this emotion.";

  const persistFavorites = async (nextFavorites: Verse[]) => {
    setFavorites(nextFavorites);
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(nextFavorites));
  };

  const openMood = (mood: Mood) => {
    setScreen({ type: 'mood', mood });
    setVerseIndex(0);
  };

  const openFavorites = () => {
    setScreen({ type: 'favorites' });
    setVerseIndex(0);
  };

  const goBack = () => {
    setScreen({ type: 'home' });
    setVerseIndex(0);
    setTurningVerse(null);
    pageTurn.stopAnimation();
    pageTurn.setValue(0);
  };

  const toggleFavoriteCurrentVerse = async () => {
    if (!currentVerse) {
      return;
    }

    const nextFavorites = currentVerseIsFavorite
      ? favorites.filter(favorite => getVerseId(favorite) !== getVerseId(currentVerse))
      : [...favorites, currentVerse];

    await persistFavorites(nextFavorites);
  };

  const animateToVerse = (nextIndex: number, direction: 'next' | 'prev') => {
    if (!currentVerse || nextIndex === verseIndex) {
      return;
    }

    setTurningVerse(currentVerse);
    setTurnDirection(direction);
    pageTurn.setValue(0);
    setVerseIndex(nextIndex);

    Animated.timing(pageTurn, {
      toValue: 1,
      duration: 760,
      easing: Easing.bezier(0.37, 0.06, 0.2, 1),
      useNativeDriver: true,
    }).start(() => {
      setTurningVerse(null);
      pageTurn.setValue(0);
    });
  };

  const nextVerse = () => {
    if (activeVerses.length === 0) {
      return;
    }

    const nextIndex = (verseIndex + 1) % activeVerses.length;
    animateToVerse(nextIndex, 'next');
  };

  const previousVerse = () => {
    if (activeVerses.length === 0) {
      return;
    }

    const nextIndex = (verseIndex - 1 + activeVerses.length) % activeVerses.length;
    animateToVerse(nextIndex, 'prev');
  };

  const shareVerse = async () => {
    if (!currentVerse) {
      return;
    }

    await Share.share({
      message: `${currentVerse.reference} — ${currentVerse.text}\nSource: ${APP_SOURCE}`,
    });
  };

  const turnPageStyle = {
    opacity: pageTurn.interpolate({
      inputRange: [0, 0.8, 1],
      outputRange: [1, 1, 0],
    }),
    transform: [
      { perspective: 1600 },
      {
        rotateY: pageTurn.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', turnDirection === 'prev' ? '165deg' : '-165deg'],
        }),
      },
    ],
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#f4efe6" />

        <View style={styles.appShell}>
          <View style={styles.topBar}>
            <Text style={styles.kicker}>Daily Scripture Companion</Text>
            <Text style={styles.title} testID="title-text">
              {title}
            </Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          {screen.type === 'home' ? (
            <View style={styles.homeSection} testID="mood-selection">
              <View style={styles.buttons}>
                {moodOrder.map(mood => (
                  <Pressable
                    key={mood}
                    onPress={() => openMood(mood)}
                    style={styles.moodCard}
                    testID={`mood-${mood.toLowerCase()}`}>
                    <Text style={styles.emoji}>{moodData[mood].emoji}</Text>
                    <Text style={styles.moodLabel}>{mood}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.utilityRow}>
                <Pressable onPress={openFavorites} style={styles.homeFavoritesButton}>
                  <Text style={styles.homeFavoritesButtonText}>⭐ Favorites ({favorites.length})</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <ScrollView
              style={styles.verseScreen}
              contentContainerStyle={styles.verseContent}
              testID="verse-screen">
              <View style={styles.verseBox}>
                <View style={styles.bookShell}>
                  {turningVerse ? (
                    <Animated.View pointerEvents="none" style={[styles.turnPage, turnPageStyle]}>
                      <Text style={styles.turnVerse}>{turningVerse.reference} — {turningVerse.text}</Text>
                      <Text style={styles.source}>Source: {APP_SOURCE}</Text>
                    </Animated.View>
                  ) : null}

                  <ScrollView contentContainerStyle={styles.pageFace}>
                    {!favoritesLoaded && screen.type === 'favorites' ? (
                      <ActivityIndicator color="#7d5f2e" />
                    ) : activeVerses.length === 0 ? (
                      <>
                        <Text style={styles.verse}>No favorites yet. Save verses you love, and they will appear here.</Text>
                        <Text style={styles.source}>Source: {APP_SOURCE}</Text>
                      </>
                    ) : (
                      <>
                        <Text style={styles.pageCount}>
                          Page {verseIndex + 1} of {activeVerses.length}
                        </Text>
                        <Text style={styles.verse}>{currentVerse?.reference} — {currentVerse?.text}</Text>
                        <Text style={styles.source}>Source: {APP_SOURCE}</Text>
                      </>
                    )}
                  </ScrollView>
                </View>

                <View style={styles.controls}>
                  <Pressable onPress={previousVerse} style={styles.navButton} disabled={activeVerses.length === 0}>
                    <Text style={styles.navButtonText}>⬅ Previous Page</Text>
                  </Pressable>
                  <Pressable onPress={nextVerse} style={styles.navButton} disabled={activeVerses.length === 0}>
                    <Text style={styles.navButtonText}>Next Page ➡</Text>
                  </Pressable>
                </View>

                <View style={styles.controls}>
                  <Pressable onPress={toggleFavoriteCurrentVerse} style={styles.actionButton} disabled={!currentVerse}>
                    <Text style={styles.actionButtonText}>{currentVerseIsFavorite ? '★ Saved' : '⭐ Save'}</Text>
                  </Pressable>
                  <Pressable onPress={shareVerse} style={styles.actionButton} disabled={!currentVerse}>
                    <Text style={styles.actionButtonText}>📤 Share</Text>
                  </Pressable>
                </View>

                <Pressable onPress={goBack} style={styles.backButton}>
                  <Text style={styles.actionButtonText}>⬅ Back</Text>
                </Pressable>
              </View>
            </ScrollView>
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4efe6',
  },
  appShell: {
    flex: 1,
    margin: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(125, 95, 46, 0.28)',
    backgroundColor: 'rgba(255, 251, 241, 0.95)',
    paddingHorizontal: 18,
    paddingVertical: 20,
  },
  topBar: {
    alignItems: 'center',
  },
  kicker: {
    letterSpacing: 2.6,
    textTransform: 'uppercase',
    fontSize: 12,
    fontWeight: '700',
    color: '#7d5f2e',
    textAlign: 'center',
  },
  title: {
    marginTop: 10,
    fontSize: 34,
    fontWeight: '700',
    color: '#2f281e',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 26,
    fontSize: 15,
    color: '#4f473d',
    textAlign: 'center',
  },
  homeSection: {
    flex: 1,
    justifyContent: 'center',
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 14,
  },
  moodCard: {
    width: '47%',
    minHeight: 118,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(125, 95, 46, 0.34)',
    backgroundColor: '#f3e8ce',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#231f19',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  emoji: {
    fontSize: 30,
    marginBottom: 8,
  },
  moodLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#231f19',
  },
  utilityRow: {
    marginTop: 22,
    alignItems: 'center',
  },
  verseScreen: {
    flex: 1,
    marginTop: 20,
  },
  verseContent: {
    paddingBottom: 16,
  },
  verseBox: {
    flex: 1,
  },
  bookShell: {
    minHeight: 270,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5d9bf',
    backgroundColor: '#fffaf0',
    overflow: 'hidden',
    position: 'relative',
  },
  pageFace: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  turnPage: {
    position: 'absolute',
    top: 18,
    right: 18,
    bottom: 18,
    left: 18,
    zIndex: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(125, 95, 46, 0.24)',
    backgroundColor: '#fdf8ee',
    padding: 20,
    justifyContent: 'center',
  },
  pageCount: {
    marginBottom: 14,
    textAlign: 'center',
    fontSize: 13,
    color: '#7d5f2e',
    fontWeight: '700',
  },
  verse: {
    textAlign: 'left',
    fontSize: 22,
    lineHeight: 34,
    color: '#2b251d',
  },
  turnVerse: {
    textAlign: 'left',
    fontSize: 22,
    lineHeight: 34,
    color: '#2b251d',
  },
  source: {
    marginTop: 16,
    fontSize: 14,
    color: '#4f473d',
    textAlign: 'left',
  },
  controls: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 12,
  },
  navButton: {
    flex: 1,
    backgroundColor: '#2f4f4f',
    borderRadius: 9,
    paddingVertical: 12,
    alignItems: 'center',
  },
  navButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#9d7b41',
    borderRadius: 9,
    paddingVertical: 12,
    alignItems: 'center',
  },
  backButton: {
    marginTop: 20,
    marginBottom: 8,
    backgroundColor: '#8f2f2f',
    borderRadius: 9,
    paddingVertical: 12,
    alignItems: 'center',
  },
  homeFavoritesButton: {
    minWidth: 220,
    backgroundColor: '#9d7b41',
    borderRadius: 9,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  homeFavoritesButtonText: {
    color: '#fff9ec',
    fontSize: 15,
    fontWeight: '700',
  },
  actionButtonText: {
    color: '#fff9ec',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default App;
