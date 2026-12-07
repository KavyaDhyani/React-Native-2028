import { Pressable, StyleSheet, Text, View, Image } from 'react-native';
import type { Category } from '@/data/categories';

type CategoryPropTypes = {
    key?: string | number;
    category: Category;
    onPress: (category: Category) => void;
};

const CategoryCard = ({ category, onPress }: CategoryPropTypes) => {
  return (
    <Pressable
      style={styles.categoryCard}
      onPress={() => onPress(category)}
    >
      <Image
        source={{ uri: category.image }}
        style={styles.image}
      />

      <Text style={styles.categoryName}>
        {category.name}
      </Text>
    </Pressable>
  );
};

export default CategoryCard;

const styles = StyleSheet.create({
  categoryCard: {
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    overflow: 'hidden',
  },

  image: {
    width: '100%',
    height: 120,
    resizeMode: 'cover',
    borderRadius: 10,
  },

  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#18181B',
    marginTop: 10,
    marginBottom: 4,
    textAlign: 'center',
  },
});