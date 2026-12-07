import { categories } from "@/data/categories";
import { products } from "@/data/products";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CategoryScreen = () => {
  const { id } = useLocalSearchParams();
  const category = categories.find((category) => category.id === id);
  console.log(id);
  console.log(category);

  const categoryProducts = products.filter((prod) => prod.categoryID === id);
  
  return (
    <SafeAreaView>
      <View>
        <Text>Category with ID = {id} </Text>
        <Text>Category : {category?.name} </Text>
      </View>


    </SafeAreaView>
  );
};

export default CategoryScreen;

const styles = StyleSheet.create({});
