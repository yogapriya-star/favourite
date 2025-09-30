import * as Clipboard from "expo-clipboard";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import FontAwesome from "react-native-vector-icons/FontAwesome";

const images = [
  { id: "1", uri: "https://picsum.photos/500/700", category: "Nature", prompt: "A beautiful forest with sun rays passing through tall trees." },
  { id: "2", uri: "https://picsum.photos/500/701", category: "City", prompt: "A bustling modern city with neon lights glowing at night." },
  { id: "3", uri: "https://picsum.photos/500/702", category: "Animals", prompt: "A majestic lion sitting on a rock under the golden sunlight." },
  { id: "4", uri: "https://picsum.photos/500/703", category: "Mountains", prompt: "Snow-covered mountains reflecting in a crystal-clear lake." },
  { id: "5", uri: "https://picsum.photos/500/704", category: "Food", prompt: "A delicious plate of sushi with vibrant colors." },
  { id: "6", uri: "https://picsum.photos/500/705", category: "People", prompt: "A delicious plate of sushi with vibrant colors."  },
  { id: "7", uri: "https://picsum.photos/500/706", category: "Beach", prompt: "A delicious plate of sushi with vibrant colors."  },
  { id: "8", uri: "https://picsum.photos/500/707", category: "Architecture", prompt: "A delicious plate of sushi with vibrant colors."  },
  { id: "9", uri: "https://picsum.photos/500/704", category: "Food" , prompt: "A delicious plate of sushi with vibrant colors." },
  { id: "10", uri: "https://picsum.photos/500/705", category: "People", prompt: "A delicious plate of sushi with vibrant colors."  },
  { id: "11", uri: "https://picsum.photos/500/706", category: "Beach" , prompt: "A delicious plate of sushi with vibrant colors." },
  { id: "12", uri: "https://picsum.photos/500/707", category: "Architecture", prompt: "A delicious plate of sushi with vibrant colors."  },
  { id: "13", uri: "https://picsum.photos/500/704", category: "Food" , prompt: "A delicious plate of sushi with vibrant colors." },
  { id: "14", uri: "https://picsum.photos/500/705", category: "People", prompt: "A delicious plate of sushi with vibrant colors."  },
  { id: "15", uri: "https://picsum.photos/500/706", category: "Beach" , prompt: "A delicious plate of sushi with vibrant colors." },
  { id: "16", uri: "https://picsum.photos/500/707", category: "Architecture", prompt: "A delicious plate of sushi with vibrant colors."  }
];

export default function FavoriteScreen() {
  const [liked, setLiked] = useState<{ [key: string]: boolean }>({});
  const [search, setSearch] = useState("");
  const [filteredData, setFilteredData] = useState(images);
  const [activePrompt, setActivePrompt] = useState<string | null>(null);

  const [copyMessage, setCopyMessage] = useState(false); // ✅ success banner toggle
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const lastTap = useRef<number | null>(null);
  const animations = useRef<{ [key: string]: Animated.Value }>({}).current;

  const [numColumns, setNumColumns] = useState(2);

  // 🔥 Responsive columns
  const updateLayout = () => {
    const screenWidth = Dimensions.get("window").width;
    if (screenWidth >= 1024) setNumColumns(4);
    else if (screenWidth >= 600) setNumColumns(3);
    else setNumColumns(2);
  };

  useEffect(() => {
    updateLayout();
    const subscription = Dimensions.addEventListener("change", updateLayout);
    return () => subscription.remove();
  }, []);

  // 🔎 Search filter
  useEffect(() => {
    if (search.trim() === "") {
      setFilteredData(images);
    } else {
      const lowerSearch = search.toLowerCase();
      setFilteredData(
        images.filter((item) =>
          item.category.toLowerCase().includes(lowerSearch)
        )
      );
    }
  }, [search]);

  const toggleLike = (id: string) => {
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const triggerHeartAnimation = (id: string) => {
    if (!animations[id]) animations[id] = new Animated.Value(0);
    animations[id].setValue(0);
    Animated.sequence([
      Animated.spring(animations[id], { toValue: 1, useNativeDriver: true }),
      Animated.timing(animations[id], {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleDoubleTap = (id: string) => {
    const now = Date.now();
    if (lastTap.current && now - lastTap.current < 300) {
      toggleLike(id);
      triggerHeartAnimation(id);
    }
    lastTap.current = now;
  };

  const copyPrompt = async (text: string) => {
    await Clipboard.setStringAsync(text);

    // ✅ show animated success message
    setCopyMessage(true);
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => setCopyMessage(false));
      }, 1200);
    });
  };

  const renderItem = ({ item }: any) => {
    if (!animations[item.id]) animations[item.id] = new Animated.Value(0);

    const scale = animations[item.id].interpolate({
      inputRange: [0, 1],
      outputRange: [0.5, 1.5],
    });

    const opacity = animations[item.id];

    return (
      <Pressable
        onPress={() => handleDoubleTap(item.id)}
        style={[styles.card, { flex: 1 / numColumns }]}
      >
        <Image
          source={{ uri: item.uri }}
          style={styles.image}
          resizeMode="cover"
        />

        {/* Heart Button */}
        <TouchableOpacity
          style={styles.heartIcon}
          onPress={() => toggleLike(item.id)}
        >
          <FontAwesome
            name="heart"
            size={22}
            color={liked[item.id] ? "red" : "white"}
          />
        </TouchableOpacity>

        {/* View Prompt Button */}
        <TouchableOpacity
          style={styles.promptBtn}
          onPress={() =>
            setActivePrompt(activePrompt === item.id ? null : item.id)
          }
        >
          <FontAwesome
            name={activePrompt === item.id ? "eye-slash" : "eye"}
            size={20}
            color="white"
          />
        </TouchableOpacity>

        {/* Prompt Overlay */}
        {/* Prompt Overlay */}
{activePrompt === item.id && (
  <View style={styles.promptOverlay}>
    <Animated.ScrollView
      showsVerticalScrollIndicator={false} // ✅ hidden scrollbar
      contentContainerStyle={styles.promptScroll}
    >
      <Text style={styles.promptText}>{item.prompt}</Text>
    </Animated.ScrollView>

    <View style={styles.promptActions}>
      {/* Copy button */}
      <TouchableOpacity onPress={() => copyPrompt(item.prompt)}>
        <FontAwesome name="copy" size={22} color="white" />
      </TouchableOpacity>

      {/* Close button */}
      <TouchableOpacity onPress={() => setActivePrompt(null)}>
        <FontAwesome name="eye-slash" size={22} color="white" />
      </TouchableOpacity>
    </View>
  </View>
)}


        {/* Big Animated Heart */}
        <Animated.View
          style={[
            styles.bigHeart,
            {
              opacity,
              transform: [{ scale }],
            },
          ]}
        >
          <FontAwesome name="heart" size={80} color="white" />
        </Animated.View>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <FontAwesome
          name="search"
          size={18}
          color="#666"
          style={{ marginRight: 8 }}
        />
        <TextInput
          style={styles.searchBar}
          placeholder="Search by category..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#999"
        />
        {search.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearch("")}
            style={styles.clearBtn}
          >
            <FontAwesome name="times-circle" size={20} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        key={numColumns}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        bounces={true}
        contentContainerStyle={{ padding: 8 }}
        columnWrapperStyle={{ gap: 8 }}
      />

      {/* ✅ Success Banner */}
      {copyMessage && (
        <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
          <Text style={styles.toastText}>✅ Prompt copied!</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    margin: 10,
    paddingHorizontal: 12,
    borderRadius: 25,
    backgroundColor: "#f1f1f1",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  searchBar: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    paddingVertical: 8,
  },
  clearBtn: {
    marginLeft: 6,
  },
  card: {
    aspectRatio: 1,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    marginBottom: 8,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  heartIcon: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 6,
    borderRadius: 20,
    zIndex: 10,
  },
  promptBtn: {
    position: "absolute",
    bottom: 10,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 6,
    borderRadius: 20,
  },
  promptActions: {
    flexDirection: "row",
    gap: 16,
  },
  bigHeart: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },
  toast: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
    backgroundColor: "#333",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  toastText: {
    color: "white",
    fontSize: 14,
  },
  promptOverlay: {
  ...StyleSheet.absoluteFillObject,
  backgroundColor: "rgba(0,0,0,0.7)",
  justifyContent: "center",
  alignItems: "center",
  padding: 16,
},

promptScroll: {
  flexGrow: 1,
  justifyContent: "center",
},

promptText: {
  color: "white",
  textAlign: "center",
  lineHeight: 20,
  // ✅ Responsive font size
  fontSize: Dimensions.get("window").width < 400 ? 12 : 
             Dimensions.get("window").width < 800 ? 14 : 16,
},

});
