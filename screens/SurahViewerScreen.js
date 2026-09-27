// import React, { useState, useEffect } from 'react';
// import { View, Image, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
// import { useRoute } from '@react-navigation/native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import Swiper from 'react-native-swiper';

// const SurahViewer = () => {
//     const route = useRoute();
//     const { surahNumber } = route.params;
//     const [pages, setPages] = useState([]);
//     const [bookmarkedPage, setBookmarkedPage] = useState(null);

//     useEffect(() => {
//         loadPages();
//         loadBookmark();
//     }, []);

//     const loadPages = () => {
//         const surahFolder = `../assets/quran_pages/${surahNumber}/`;
//         const totalPages = 20; // Example, replace with actual page count per Surah
//         let images = [];
//         for (let i = 1; i <= totalPages; i++) {
//             images.push({ id: i, uri: `${surahFolder}${i}.jpg` });
//         }
//         setPages(images);
//     };

//     const saveBookmark = async (pageNumber) => {
//         try {
//             await AsyncStorage.setItem(`bookmark_${surahNumber}`, pageNumber.toString());
//             setBookmarkedPage(pageNumber);
//         } catch (error) {
//             console.error('Error saving bookmark', error);
//         }
//     };

//     const loadBookmark = async () => {
//         try {
//             const savedPage = await AsyncStorage.getItem(`bookmark_${surahNumber}`);
//             if (savedPage) setBookmarkedPage(parseInt(savedPage));
//         } catch (error) {
//             console.error('Error loading bookmark', error);
//         }
//     };

//     return (
//         <View style={styles.container}>
//             <Swiper loop={false} showsPagination={false} index={bookmarkedPage ? bookmarkedPage - 1 : 0}>
//                 {pages.map((page) => (
//                     <View key={page.id} style={styles.pageContainer}>
//                         <Image source={{ uri: page.uri }} style={styles.pageImage} />
//                         <TouchableOpacity style={styles.bookmarkButton} onPress={() => saveBookmark(page.id)}>
//                             <Image source={require('../assets/bookmark_icon.png')} style={styles.bookmarkIcon} />
//                         </TouchableOpacity>
//                     </View>
//                 ))}
//             </Swiper>
//         </View>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: '#fff',
//     },
//     pageContainer: {
//         flex: 1,
//         justifyContent: 'center',
//         alignItems: 'center',
//     },
//     pageImage: {
//         width: '100%',
//         height: '100%',
//         resizeMode: 'contain',
//     },
//     bookmarkButton: {
//         position: 'absolute',
//         top: 20,
//         right: 20,
//         backgroundColor: 'rgba(0,0,0,0.5)',
//         padding: 10,
//         borderRadius: 50,
//     },
//     bookmarkIcon: {
//         width: 24,
//         height: 24,
//     },
// });

// export default SurahViewer;


import React, { useState, useEffect } from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Swiper from 'react-native-swiper';
import surahMap from '../SurahMap.json'; // Import the JSON mapping file
import { imageMap } from '../imageMap'; 

const SurahViewer = () => {
const key = `${surahNumber}-${pageNumber}`;
const imageSource = imageMap[key];

return (
  <Image
    source={imageSource}
    style={{ width: '100%', height: 500, resizeMode: 'contain' }}
  />
);
};

export default SurahViewer;

// const SurahViewer = () => {
//   const route = useRoute();
//   const { surahNumber } = route.params;
//   const [pages, setPages] = useState([]);
//   const [bookmarkedPage, setBookmarkedPage] = useState(null);

//   useEffect(() => {
//     loadPages();
//     loadBookmark();
//   }, []);

//   const loadPages = () => {
//     // Find the chapter in the JSON mapping file
//     const chapterData = surahMap.find(chap => chap.chapter === surahNumber);
//     if (chapterData && chapterData.images) {
//       // Map the images to the format needed by our component
//       const images = chapterData.images.map(img => ({
//         id: img.page,
//         uri: img.path,
//       }));
//       setPages(images);
//     }
//   };

//   const saveBookmark = async (pageNumber) => {
//     try {
//       await AsyncStorage.setItem(`bookmark_${surahNumber}`, pageNumber.toString());
//       setBookmarkedPage(pageNumber);
//     } catch (error) {
//       console.error('Error saving bookmark', error);
//     }
//   };

//   const loadBookmark = async () => {
//     try {
//       const savedPage = await AsyncStorage.getItem(`bookmark_${surahNumber}`);
//       if (savedPage) setBookmarkedPage(parseInt(savedPage));
//     } catch (error) {
//       console.error('Error loading bookmark', error);
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <Swiper
//         loop={false}
//         showsPagination={false}
//         index={bookmarkedPage ? bookmarkedPage - 1 : 0}
//       >
//         {pages.map((page) => (
//           <View key={page.id} style={styles.pageContainer}>
//             <Image source={{ uri: page.uri }} style={styles.pageImage} />
//             <TouchableOpacity
//               style={styles.bookmarkButton}
//               onPress={() => saveBookmark(page.id)}
//             >
//               <Image source={require('../assets/logo.png')} style={styles.bookmarkIcon} />
//             </TouchableOpacity>
//           </View>
//         ))}
//       </Swiper>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   pageContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   pageImage: {
//     width: '100%',
//     height: '100%',
//     resizeMode: 'contain',
//   },
//   bookmarkButton: {
//     position: 'absolute',
//     top: 20,
//     right: 20,
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     padding: 10,
//     borderRadius: 50,
//   },
//   bookmarkIcon: {
//     width: 24,
//     height: 24,
//   },
// });

// export default SurahViewer;
