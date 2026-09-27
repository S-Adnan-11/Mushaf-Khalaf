// import React from 'react';
// import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image } from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// import colors from '../constants/colors';
// const surahs = [
//     { number: 1, name: 'Al-Fatihah', meaning: 'The Opening', arabic: 'الفاتحة' },
//     { number: 2, name: 'Al-Baqarah', meaning: 'The Cow', arabic: 'البقرة' },
//     { number: 3, name: 'Aal-e-Imran', meaning: 'The Family of Imraan', arabic: 'آل عمران' },
//     { number: 4, name: 'An-Nisa’', meaning: 'The Women', arabic: 'النساء' },
//     { number: 5, name: 'Al-Ma’idah', meaning: 'The Table Spread with Food', arabic: 'المائدة' },
//     { number: 6, name: 'Al-An’am', meaning: 'The Cattle', arabic: 'الأنعام' },
//     { number: 7, name: 'Al-A’raf', meaning: 'The Heights', arabic: 'الأعراف' },
//     { number: 8, name: 'Al-Anfal', meaning: 'The Spoils of War', arabic: 'الأنفال' },
//     { number: 9, name: 'At-Tawbah', meaning: 'The Repentance', arabic: 'التوبة' },
//     { number: 10, name: 'Yunus', meaning: 'Jonah', arabic: 'يونس' },
//     { number: 11, name: 'Hud', meaning: 'Hud', arabic: 'هود' },
//     { number: 12, name: 'Yusuf', meaning: 'Joseph', arabic: 'يوسف' },
//     { number: 13, name: 'Ar-Ra’d', meaning: 'The Thunder', arabic: 'الرعد' },
//     { number: 14, name: 'Ibrahim', meaning: 'Abraham', arabic: 'إبراهيم' },
//     { number: 15, name: 'Al-Hijr', meaning: 'The Rocky Tract', arabic: 'الحجر' },
//     { number: 16, name: 'An-Nahl', meaning: 'The Bee', arabic: 'النحل' },
//     { number: 17, name: 'Al-Isra’', meaning: 'The Night Journey', arabic: 'الإسراء' },
//     { number: 18, name: 'Al-Kahf', meaning: 'The Cave', arabic: 'الكهف' },
//     { number: 19, name: 'Maryam', meaning: 'Mary', arabic: 'مريم' },
//     { number: 20, name: 'Taha', meaning: 'Taha', arabic: 'طه' },
//     { number: 21, name: 'Al-Anbiya’', meaning: 'The Prophets', arabic: 'الأنبياء' },
//     { number: 22, name: 'Al-Hajj', meaning: 'The Pilgrimage', arabic: 'الحج' },
//     { number: 23, name: 'Al-Mu’minun', meaning: 'The Believers', arabic: 'المؤمنون' },
//     { number: 24, name: 'An-Nur', meaning: 'The Light', arabic: 'النور' },
//     { number: 25, name: 'Al-Furqan', meaning: 'The Criterion', arabic: 'الفرقان' },
//     { number: 26, name: 'Ash-Shu’ara', meaning: 'The Poets', arabic: 'الشعراء' },
//     { number: 27, name: 'An-Naml', meaning: 'The Ant', arabic: 'النمل' },
//     { number: 28, name: 'Al-Qasas', meaning: 'The Stories', arabic: 'القصص' },
//     { number: 29, name: 'Al-Ankabut', meaning: 'The Spider', arabic: 'العنكبوت' },
//     { number: 30, name: 'Ar-Rum', meaning: 'The Romans', arabic: 'الروم' },
//     { number: 31, name: 'Luqman', meaning: 'Luqman', arabic: 'لقمان' },
//     { number: 32, name: 'As-Sajda', meaning: 'The Prostration', arabic: 'السجدة' },
//     { number: 33, name: 'Al-Ahzab', meaning: 'The Combined Forces', arabic: 'الأحزاب' },
//     { number: 34, name: 'Saba’', meaning: 'Sheba', arabic: 'سبأ' },
//     { number: 35, name: 'Fatir', meaning: 'The Originator', arabic: 'فاطر' },
//     { number: 36, name: 'Ya-Sin', meaning: 'Ya-Sin', arabic: 'يس' },
//     { number: 37, name: 'As-Saffat', meaning: 'The Rangers', arabic: 'الصافات' },
//     { number: 38, name: 'Sad', meaning: 'Sad', arabic: 'ص' },
//     { number: 39, name: 'Az-Zumar', meaning: 'The Groups', arabic: 'الزمر' },
//     { number: 40, name: 'Fussilat', meaning: 'Explained in Detail', arabic: 'فصلت' },
//     { number: 41, name: 'Al-Ahqaf', meaning: 'The Wind-Curved Sandhills', arabic: 'الأحقاف' },
//     { number: 42, name: 'Ash-Shura', meaning: 'The Consultation', arabic: 'الشورى' },
//     { number: 43, name: 'Az-Zukhruf', meaning: 'The Gold Adornments', arabic: 'الزخرف' },
//     { number: 44, name: 'Ad-Dukhan', meaning: 'The Smoke', arabic: 'الدخان' },
//     { number: 45, name: 'Al-Jathiya', meaning: 'The Kneeling', arabic: 'الجاثية' },
//     { number: 46, name: 'Al-Ahqaf', meaning: 'The Wind-Curved Sandhills', arabic: 'الأحقاف' },
//     { number: 47, name: 'Muhammad', meaning: 'Muhammad', arabic: 'محمد' },
//     { number: 48, name: 'Al-Fath', meaning: 'The Victory', arabic: 'الفتح' },
//     { number: 49, name: 'Al-Hujurat', meaning: 'The Rooms', arabic: 'الحجرات' },
//     { number: 50, name: 'Qaf', meaning: 'Qaf', arabic: 'ق' },
//     { number: 51, name: 'Adh-Dhariyat', meaning: 'The Winnowing Winds', arabic: 'الذاريات' },
//     { number: 52, name: 'At-Tur', meaning: 'The Mount', arabic: 'الطور' },
//     { number: 53, name: 'An-Najm', meaning: 'The Star', arabic: 'النجم' },
//     { number: 54, name: 'Al-Qamar', meaning: 'The Moon', arabic: 'القمر' },
//     { number: 55, name: 'Ar-Rahman', meaning: 'The Beneficent', arabic: 'الرحمن' },
//     { number: 56, name: 'Al-Waqi’ah', meaning: 'The Inevitable', arabic: 'الواقعة' },
//     { number: 57, name: 'Al-Hadid', meaning: 'The Iron', arabic: 'الحديد' },
//     { number: 58, name: 'Al-Mujadila', meaning: 'The Pleading Woman', arabic: 'المجادلة' },
//     { number: 59, name: 'Al-Hashr', meaning: 'The Exile', arabic: 'الحشر' },
//     { number: 60, name: 'Al-Mumtahina', meaning: 'She that is to be examined', arabic: 'الممتحنة' },
//     { number: 61, name: 'As-Saff', meaning: 'The Ranks', arabic: 'الصف' },
//     { number: 62, name: 'Al-Jumu’ah', meaning: 'The Congregation', arabic: 'الجمعة' },
//     { number: 63, name: 'Al-Munafiqun', meaning: 'The Hypocrites', arabic: 'المنافقون' },
//     { number: 64, name: 'At-Taghabun', meaning: 'The Mutual Disillusion', arabic: 'التغابن' },
//     { number: 65, name: 'At-Talaq', meaning: 'The Divorce', arabic: 'الطلاق' },
//     { number: 66, name: 'At-Tahrim', meaning: 'The Prohibition', arabic: 'التحريم' },
//     { number: 67, name: 'Al-Mulk', meaning: 'The Sovereignty', arabic: 'الملك' },
//     { number: 68, name: 'Al-Qalam', meaning: 'The Pen', arabic: 'القلم' },
//     { number: 69, name: 'Al-Haqqah', meaning: 'The Inevitable', arabic: 'الحاقة' },
//     { number: 70, name: 'Al-Maarij', meaning: 'The Ascending Stairways', arabic: 'المعارج' },
//     { number: 71, name: 'Nuh', meaning: 'Noah', arabic: 'نوح' },
//     { number: 72, name: 'Al-Jinn', meaning: 'The Jinn', arabic: 'الجن' },
//     { number: 73, name: 'Al-Muzzammil', meaning: 'The Enshrouded One', arabic: 'المزمل' },
//     { number: 74, name: 'Al-Muddathir', meaning: 'The Cloaked One', arabic: 'المزمل' },
//     { number: 75, name: 'Al-Qiyama', meaning: 'The Resurrection', arabic: 'القيامة' },
//     { number: 76, name: 'Al-Insan', meaning: 'Man', arabic: 'الإنسان' },
//     { number: 77, name: 'Al-Mursalat', meaning: 'The Emissaries', arabic: 'المرسلات' },
//     { number: 78, name: 'An-Naba’', meaning: 'The Tidings', arabic: 'النبأ' },
//     { number: 79, name: 'An-Nazi’at', meaning: 'Those Who Drag Forth', arabic: 'النازعات' },
//     { number: 80, name: 'Abasa', meaning: 'He Frowned', arabic: 'عبس' },
//     { number: 81, name: 'At-Takwir', meaning: 'The Overthrowing', arabic: 'التكوير' },
//     { number: 82, name: 'Al-Infitar', meaning: 'The Cleaving', arabic: 'الإنفطار' },
//     { number: 83, name: 'Al-Mutaffifin', meaning: 'Defrauding', arabic: 'المطففين' },
//     { number: 84, name: 'Al-Inshiqaq', meaning: 'The Splitting Open', arabic: 'الإنشقاق' },
//     { number: 85, name: 'Al-Buruj', meaning: 'The Mansions of the Stars', arabic: 'البروج' },
//     { number: 86, name: 'At-Tariq', meaning: 'The Morning Star', arabic: 'الطارق' },
//     { number: 87, name: 'Al-A’la', meaning: 'The Most High', arabic: 'الأعلى' },
//     { number: 88, name: 'Al-Ghashiyah', meaning: 'The Overwhelming', arabic: 'الغاشية' },
//     { number: 89, name: 'Al-Fajr', meaning: 'The Dawn', arabic: 'الفجر' },
//     { number: 90, name: 'Al-Balad', meaning: 'The City', arabic: 'البلد' },
//     { number: 91, name: 'Ash-Shams', meaning: 'The Sun', arabic: 'الشمس' },
//     { number: 92, name: 'Al-Lail', meaning: 'The Night', arabic: 'الليل' },
//     { number: 93, name: 'Ad-Duhaa', meaning: 'The Morning Hours', arabic: 'الضحى' },
//     { number: 94, name: 'Ash-Sharh', meaning: 'The Relief', arabic: 'الشرح' },
//     { number: 95, name: 'At-Tin', meaning: 'The Fig', arabic: 'التين' },
//     { number: 96, name: 'Al-Alaq', meaning: 'The Clot', arabic: 'العلق' },
//     { number: 97, name: 'Al-Qadr', meaning: 'The Power', arabic: 'القدر' },
//     { number: 98, name: 'Al-Bayyina', meaning: 'The Clear Proof', arabic: 'البينة' },
//     { number: 99, name: 'Az-Zalzalah', meaning: 'The Earthquake', arabic: 'الزلزلة' },
//     { number: 100, name: 'Al-Adiyat', meaning: 'The Courser', arabic: 'العاديات' },
//     { number: 101, name: 'Al-Qari’ah', meaning: 'The Striking Hour', arabic: 'القارعة' },
//     { number: 102, name: 'At-Takathur', meaning: 'The Rivalry in world increase', arabic: 'التكاثر' },
//     { number: 103, name: 'Al-Asr', meaning: 'The Time', arabic: 'العصر' },
//     { number: 104, name: 'Al-Humazah', meaning: 'The Slanderer', arabic: 'الهمزة' },
//     { number: 105, name: 'Al-Fil', meaning: 'The Elephant', arabic: 'الفيل' },
//     { number: 106, name: 'Quraish', meaning: 'Quraish', arabic: 'قريش' },
//     { number: 107, name: 'Al-Ma’un', meaning: 'The Small Kindnesses', arabic: 'الماعون' },
//     { number: 108, name: 'Al-Kawthar', meaning: 'The Abundance', arabic: 'الكوثر' },
//     { number: 109, name: 'Al-Kafirun', meaning: 'The Disbelievers', arabic: 'الكافرون' },
//     { number: 110, name: 'An-Nasr', meaning: 'The Divine Support', arabic: 'النصر' },
//     { number: 111, name: 'Al-Masad', meaning: 'The Palm Fiber', arabic: 'المسد' },
//     { number: 112, name: 'Al-Ikhlas', meaning: 'The Sincerity', arabic: 'الإخلاص' },
//     { number: 113, name: 'Al-Falaq', meaning: 'The Daybreak', arabic: 'الفلق' },
//     { number: 114, name: 'An-Nas', meaning: 'The People', arabic: 'الناس' }
// ];


// const HomeScreen = () => {
//     const navigation = useNavigation();

//     const renderSurah = ({ item }) => (
//         <TouchableOpacity style={styles.surahItem} onPress={() => navigation.navigate('SurahViewer', { surahNumber: item.number })}>
//             <Text style={styles.number}>{item.number}</Text>
//             <View style={styles.textContainer}>
//                 <Text style={styles.surahName}>{item.name}</Text>
//                 <Text style={styles.meaning}>{item.meaning}</Text>
//             </View>
//             <Text style={styles.arabic}>{item.arabic}</Text>
//         </TouchableOpacity>
//     );

//     return (
//         <View style={styles.container}>
//             <FlatList
//                 data={surahs}
//                 keyExtractor={(item) => item.number.toString()}
//                 renderItem={renderSurah}
//             />
//         </View>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: '#fff',
//         padding: 10,
//     },
//     surahItem: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         paddingVertical: 15,
//         borderBottomWidth: 1,
//         borderBottomColor: '#ddd',
//     },
//     number: {
//         fontSize: 20,
//         fontWeight: 'bold',
//         marginLeft: 10,
//         marginRight: 40,
//     },
//     textContainer: {
//         flex: 1,
//     },
//     surahName: {
//         fontSize: 18,
//         color: colors.primary,
//         fontWeight: 'bold',
//     },
//     meaning: {
//         fontSize: 14,
//         color: '#666',
//     },
//     arabic: {
//         fontSize: 22,
//         fontWeight: 'bold',
//         color: '#333',
//     },
// });

// export default HomeScreen;


import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import colors from '../constants/colors';

const surahs = [
    { number: 1, name: 'Al-Fatihah', meaning: 'The Opening', arabic: 'الفاتحة' },
    { number: 2, name: 'Al-Baqarah', meaning: 'The Cow', arabic: 'البقرة' },
    { number: 3, name: 'Aal-e-Imran', meaning: 'The Family of Imraan', arabic: 'آل عمران' },
    { number: 4, name: 'An-Nisa’', meaning: 'The Women', arabic: 'النساء' },
    { number: 5, name: 'Al-Ma’idah', meaning: 'The Table Spread with Food', arabic: 'المائدة' },
    { number: 6, name: 'Al-An’am', meaning: 'The Cattle', arabic: 'الأنعام' },
    { number: 7, name: 'Al-A’raf', meaning: 'The Heights', arabic: 'الأعراف' },
    { number: 8, name: 'Al-Anfal', meaning: 'The Spoils of War', arabic: 'الأنفال' },
    { number: 9, name: 'At-Tawbah', meaning: 'The Repentance', arabic: 'التوبة' },
    { number: 10, name: 'Yunus', meaning: 'Jonah', arabic: 'يونس' },
    { number: 11, name: 'Hud', meaning: 'Hud', arabic: 'هود' },
    { number: 12, name: 'Yusuf', meaning: 'Joseph', arabic: 'يوسف' },
    { number: 13, name: 'Ar-Ra’d', meaning: 'The Thunder', arabic: 'الرعد' },
    { number: 14, name: 'Ibrahim', meaning: 'Abraham', arabic: 'إبراهيم' },
    { number: 15, name: 'Al-Hijr', meaning: 'The Rocky Tract', arabic: 'الحجر' },
    { number: 16, name: 'An-Nahl', meaning: 'The Bee', arabic: 'النحل' },
    { number: 17, name: 'Al-Isra’', meaning: 'The Night Journey', arabic: 'الإسراء' },
    { number: 18, name: 'Al-Kahf', meaning: 'The Cave', arabic: 'الكهف' },
    { number: 19, name: 'Maryam', meaning: 'Mary', arabic: 'مريم' },
    { number: 20, name: 'Taha', meaning: 'Taha', arabic: 'طه' },
    { number: 21, name: 'Al-Anbiya’', meaning: 'The Prophets', arabic: 'الأنبياء' },
    { number: 22, name: 'Al-Hajj', meaning: 'The Pilgrimage', arabic: 'الحج' },
    { number: 23, name: 'Al-Mu’minun', meaning: 'The Believers', arabic: 'المؤمنون' },
    { number: 24, name: 'An-Nur', meaning: 'The Light', arabic: 'النور' },
    { number: 25, name: 'Al-Furqan', meaning: 'The Criterion', arabic: 'الفرقان' },
    { number: 26, name: 'Ash-Shu’ara', meaning: 'The Poets', arabic: 'الشعراء' },
    { number: 27, name: 'An-Naml', meaning: 'The Ant', arabic: 'النمل' },
    { number: 28, name: 'Al-Qasas', meaning: 'The Stories', arabic: 'القصص' },
    { number: 29, name: 'Al-Ankabut', meaning: 'The Spider', arabic: 'العنكبوت' },
    { number: 30, name: 'Ar-Rum', meaning: 'The Romans', arabic: 'الروم' },
    { number: 31, name: 'Luqman', meaning: 'Luqman', arabic: 'لقمان' },
    { number: 32, name: 'As-Sajda', meaning: 'The Prostration', arabic: 'السجدة' },
    { number: 33, name: 'Al-Ahzab', meaning: 'The Combined Forces', arabic: 'الأحزاب' },
    { number: 34, name: 'Saba’', meaning: 'Sheba', arabic: 'سبأ' },
    { number: 35, name: 'Fatir', meaning: 'The Originator', arabic: 'فاطر' },
    { number: 36, name: 'Ya-Sin', meaning: 'Ya-Sin', arabic: 'يس' },
    { number: 37, name: 'As-Saffat', meaning: 'The Rangers', arabic: 'الصافات' },
    { number: 38, name: 'Sad', meaning: 'Sad', arabic: 'ص' },
    { number: 39, name: 'Az-Zumar', meaning: 'The Groups', arabic: 'الزمر' },
    { number: 40, name: 'Fussilat', meaning: 'Explained in Detail', arabic: 'فصلت' },
    { number: 41, name: 'Al-Ahqaf', meaning: 'The Wind-Curved Sandhills', arabic: 'الأحقاف' },
    { number: 42, name: 'Ash-Shura', meaning: 'The Consultation', arabic: 'الشورى' },
    { number: 43, name: 'Az-Zukhruf', meaning: 'The Gold Adornments', arabic: 'الزخرف' },
    { number: 44, name: 'Ad-Dukhan', meaning: 'The Smoke', arabic: 'الدخان' },
    { number: 45, name: 'Al-Jathiya', meaning: 'The Kneeling', arabic: 'الجاثية' },
    { number: 46, name: 'Al-Ahqaf', meaning: 'The Wind-Curved Sandhills', arabic: 'الأحقاف' },
    { number: 47, name: 'Muhammad', meaning: 'Muhammad', arabic: 'محمد' },
    { number: 48, name: 'Al-Fath', meaning: 'The Victory', arabic: 'الفتح' },
    { number: 49, name: 'Al-Hujurat', meaning: 'The Rooms', arabic: 'الحجرات' },
    { number: 50, name: 'Qaf', meaning: 'Qaf', arabic: 'ق' },
    { number: 51, name: 'Adh-Dhariyat', meaning: 'The Winnowing Winds', arabic: 'الذاريات' },
    { number: 52, name: 'At-Tur', meaning: 'The Mount', arabic: 'الطور' },
    { number: 53, name: 'An-Najm', meaning: 'The Star', arabic: 'النجم' },
    { number: 54, name: 'Al-Qamar', meaning: 'The Moon', arabic: 'القمر' },
    { number: 55, name: 'Ar-Rahman', meaning: 'The Beneficent', arabic: 'الرحمن' },
    { number: 56, name: 'Al-Waqi’ah', meaning: 'The Inevitable', arabic: 'الواقعة' },
    { number: 57, name: 'Al-Hadid', meaning: 'The Iron', arabic: 'الحديد' },
    { number: 58, name: 'Al-Mujadila', meaning: 'The Pleading Woman', arabic: 'المجادلة' },
    { number: 59, name: 'Al-Hashr', meaning: 'The Exile', arabic: 'الحشر' },
    { number: 60, name: 'Al-Mumtahina', meaning: 'She that is to be examined', arabic: 'الممتحنة' },
    { number: 61, name: 'As-Saff', meaning: 'The Ranks', arabic: 'الصف' },
    { number: 62, name: 'Al-Jumu’ah', meaning: 'The Congregation', arabic: 'الجمعة' },
    { number: 63, name: 'Al-Munafiqun', meaning: 'The Hypocrites', arabic: 'المنافقون' },
    { number: 64, name: 'At-Taghabun', meaning: 'The Mutual Disillusion', arabic: 'التغابن' },
    { number: 65, name: 'At-Talaq', meaning: 'The Divorce', arabic: 'الطلاق' },
    { number: 66, name: 'At-Tahrim', meaning: 'The Prohibition', arabic: 'التحريم' },
    { number: 67, name: 'Al-Mulk', meaning: 'The Sovereignty', arabic: 'الملك' },
    { number: 68, name: 'Al-Qalam', meaning: 'The Pen', arabic: 'القلم' },
    { number: 69, name: 'Al-Haqqah', meaning: 'The Inevitable', arabic: 'الحاقة' },
    { number: 70, name: 'Al-Maarij', meaning: 'The Ascending Stairways', arabic: 'المعارج' },
    { number: 71, name: 'Nuh', meaning: 'Noah', arabic: 'نوح' },
    { number: 72, name: 'Al-Jinn', meaning: 'The Jinn', arabic: 'الجن' },
    { number: 73, name: 'Al-Muzzammil', meaning: 'The Enshrouded One', arabic: 'المزمل' },
    { number: 74, name: 'Al-Muddathir', meaning: 'The Cloaked One', arabic: 'المزمل' },
    { number: 75, name: 'Al-Qiyama', meaning: 'The Resurrection', arabic: 'القيامة' },
    { number: 76, name: 'Al-Insan', meaning: 'Man', arabic: 'الإنسان' },
    { number: 77, name: 'Al-Mursalat', meaning: 'The Emissaries', arabic: 'المرسلات' },
    { number: 78, name: 'An-Naba’', meaning: 'The Tidings', arabic: 'النبأ' },
    { number: 79, name: 'An-Nazi’at', meaning: 'Those Who Drag Forth', arabic: 'النازعات' },
    { number: 80, name: 'Abasa', meaning: 'He Frowned', arabic: 'عبس' },
    { number: 81, name: 'At-Takwir', meaning: 'The Overthrowing', arabic: 'التكوير' },
    { number: 82, name: 'Al-Infitar', meaning: 'The Cleaving', arabic: 'الإنفطار' },
    { number: 83, name: 'Al-Mutaffifin', meaning: 'Defrauding', arabic: 'المطففين' },
    { number: 84, name: 'Al-Inshiqaq', meaning: 'The Splitting Open', arabic: 'الإنشقاق' },
    { number: 85, name: 'Al-Buruj', meaning: 'The Mansions of the Stars', arabic: 'البروج' },
    { number: 86, name: 'At-Tariq', meaning: 'The Morning Star', arabic: 'الطارق' },
    { number: 87, name: 'Al-A’la', meaning: 'The Most High', arabic: 'الأعلى' },
    { number: 88, name: 'Al-Ghashiyah', meaning: 'The Overwhelming', arabic: 'الغاشية' },
    { number: 89, name: 'Al-Fajr', meaning: 'The Dawn', arabic: 'الفجر' },
    { number: 90, name: 'Al-Balad', meaning: 'The City', arabic: 'البلد' },
    { number: 91, name: 'Ash-Shams', meaning: 'The Sun', arabic: 'الشمس' },
    { number: 92, name: 'Al-Lail', meaning: 'The Night', arabic: 'الليل' },
    { number: 93, name: 'Ad-Duhaa', meaning: 'The Morning Hours', arabic: 'الضحى' },
    { number: 94, name: 'Ash-Sharh', meaning: 'The Relief', arabic: 'الشرح' },
    { number: 95, name: 'At-Tin', meaning: 'The Fig', arabic: 'التين' },
    { number: 96, name: 'Al-Alaq', meaning: 'The Clot', arabic: 'العلق' },
    { number: 97, name: 'Al-Qadr', meaning: 'The Power', arabic: 'القدر' },
    { number: 98, name: 'Al-Bayyina', meaning: 'The Clear Proof', arabic: 'البينة' },
    { number: 99, name: 'Az-Zalzalah', meaning: 'The Earthquake', arabic: 'الزلزلة' },
    { number: 100, name: 'Al-Adiyat', meaning: 'The Courser', arabic: 'العاديات' },
    { number: 101, name: 'Al-Qari’ah', meaning: 'The Striking Hour', arabic: 'القارعة' },
    { number: 102, name: 'At-Takathur', meaning: 'The Rivalry in world increase', arabic: 'التكاثر' },
    { number: 103, name: 'Al-Asr', meaning: 'The Time', arabic: 'العصر' },
    { number: 104, name: 'Al-Humazah', meaning: 'The Slanderer', arabic: 'الهمزة' },
    { number: 105, name: 'Al-Fil', meaning: 'The Elephant', arabic: 'الفيل' },
    { number: 106, name: 'Quraish', meaning: 'Quraish', arabic: 'قريش' },
    { number: 107, name: 'Al-Ma’un', meaning: 'The Small Kindnesses', arabic: 'الماعون' },
    { number: 108, name: 'Al-Kawthar', meaning: 'The Abundance', arabic: 'الكوثر' },
    { number: 109, name: 'Al-Kafirun', meaning: 'The Disbelievers', arabic: 'الكافرون' },
    { number: 110, name: 'An-Nasr', meaning: 'The Divine Support', arabic: 'النصر' },
    { number: 111, name: 'Al-Masad', meaning: 'The Palm Fiber', arabic: 'المسد' },
    { number: 112, name: 'Al-Ikhlas', meaning: 'The Sincerity', arabic: 'الإخلاص' },
    { number: 113, name: 'Al-Falaq', meaning: 'The Daybreak', arabic: 'الفلق' },
    { number: 114, name: 'An-Nas', meaning: 'The People', arabic: 'الناس' }
]

const HomeScreen = () => {
    const navigation = useNavigation();

    const renderSurah = ({ item }) => (
        <TouchableOpacity
            style={styles.surahItem}
            onPress={() => navigation.navigate('SurahViewer', { surahNumber: item.number })}
        >
            <Text style={styles.number}>{item.number}</Text>
            <View style={styles.textContainer}>
                <Text style={styles.surahName}>{item.name}</Text>
                <Text style={styles.meaning}>{item.meaning}</Text>
            </View>
            <Text style={styles.arabic}>{item.arabic}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={surahs}
                keyExtractor={(item) => item.number.toString()}
                renderItem={renderSurah}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        padding: 10,
    },
    surahItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
    },
    number: {
        fontSize: 20,
        fontWeight: 'bold',
        marginLeft: 10,
        marginRight: 40,
    },
    textContainer: {
        flex: 1,
    },
    surahName: {
        fontSize: 18,
        color: colors.primary,
        fontWeight: 'bold',
    },
    meaning: {
        fontSize: 14,
        color: '#666',
    },
    arabic: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
    },
});

export default HomeScreen;
