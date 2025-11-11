import requests
import os
from typing import Optional, Dict, List

class FDCService:
    """Service for interacting with USDA FoodData Central API"""
    
    SEARCH_URL = "https://api.nal.usda.gov/fdc/v1/foods/search"
    FOOD_URL = "https://api.nal.usda.gov/fdc/v1/food"
    
    def __init__(self):
        self.api_key = os.getenv("FDC_API_KEY")
        
        if not self.api_key:
            raise ValueError("FDC API key not found in environment variables")
    
    def search_food(self, query: str, page_size: int = 5) -> Optional[List[Dict]]:
        """
        Search for foods matching the query
        Returns list of food items with fdc_id and description
        """
        try:
            params = {
                "api_key": self.api_key,
                "query": query,
                "pageSize": page_size,
                "dataType": ["Foundation", "SR Legacy"]  # High quality data sources
            }
            
            response = requests.get(self.SEARCH_URL, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            foods = data.get("foods", [])
            
            if not foods:
                return None
            
            # Return simplified food list
            return [
                {
                    "fdc_id": food.get("fdcId"),
                    "description": food.get("description"),
                }
                for food in foods[:page_size]
            ]
            
        except Exception as e:
            print(f"Error searching foods: {e}")
            return None
    
    def get_nutrition(self, food_name: str, quantity: float, unit: str) -> Optional[Dict[str, float]]:
        """
        Get nutritional information for a food
        Uses search to find the food, then gets detailed nutrition
        Converts quantity to per 100g basis for calculation
        """
        try:
            # Search for the food with more specific query
            # Add "raw" for meats to get uncooked values
            search_query = food_name
            if any(meat in food_name.lower() for meat in ['chicken', 'beef', 'pork', 'fish', 'turkey', 'lamb']):
                search_query = f"{food_name} raw"
            
            foods = self.search_food(search_query, page_size=5)
            
            if not foods:
                return None
            
            # Select the best match - prefer "raw" and "skinless" for meats
            selected_food = foods[0]
            for food in foods:
                description_lower = food["description"].lower()
                # Prefer raw and skinless versions
                if "raw" in description_lower:
                    if any(meat in food_name.lower() for meat in ['chicken', 'breast']):
                        if "skinless" in description_lower or "without skin" in description_lower:
                            selected_food = food
                            break
                    else:
                        selected_food = food
                        break
            
            fdc_id = selected_food["fdc_id"]
            print(f"Selected food: {selected_food['description']} (ID: {fdc_id})")
            
            # Get detailed nutrition data
            params = {"api_key": self.api_key}
            response = requests.get(f"{self.FOOD_URL}/{fdc_id}", params=params, timeout=10)
            response.raise_for_status()
            
            food_data = response.json()
            nutrients = food_data.get("foodNutrients", [])
            
            # Extract nutritional values (per 100g)
            # Map multiple possible nutrient names to our keys
            nutrition_per_100g = {
                "calories": 0,
                "protein": 0,
                "carbs": 0,
                "fats": 0,
                "fiber": 0
            }
            
            for nutrient in nutrients:
                nutrient_name = nutrient.get("nutrient", {}).get("name", "")
                amount = nutrient.get("amount", 0)
                unit_name = nutrient.get("nutrient", {}).get("unitName", "")
                
                # Energy/Calories
                if "Energy" in nutrient_name or "energy" in nutrient_name:
                    if unit_name == "KCAL" or unit_name == "kcal":
                        nutrition_per_100g["calories"] = amount
                    elif unit_name == "kJ":
                        nutrition_per_100g["calories"] = amount / 4.184  # Convert kJ to kcal
                
                # Protein
                elif "Protein" in nutrient_name:
                    nutrition_per_100g["protein"] = amount
                
                # Carbohydrates
                elif "Carbohydrate" in nutrient_name:
                    nutrition_per_100g["carbs"] = amount
                
                # Fats
                elif "Total lipid" in nutrient_name or "Total Lipid" in nutrient_name or "Fat" in nutrient_name:
                    if "Total lipid" in nutrient_name or "Total Lipid" in nutrient_name:
                        nutrition_per_100g["fats"] = amount
                
                # Fiber
                elif "Fiber" in nutrient_name:
                    nutrition_per_100g["fiber"] = amount
            
            print(f"Per 100g: {nutrition_per_100g}")
            
            # Calculate for the given quantity
            # Assume grams as base unit, convert others
            quantity_in_grams = self._convert_to_grams(quantity, unit)
            multiplier = quantity_in_grams / 100.0
            
            result = {
                "calories": round(nutrition_per_100g["calories"] * multiplier, 1),
                "protein": round(nutrition_per_100g["protein"] * multiplier, 1),
                "carbs": round(nutrition_per_100g["carbs"] * multiplier, 1),
                "fats": round(nutrition_per_100g["fats"] * multiplier, 1),
                "fiber": round(nutrition_per_100g["fiber"] * multiplier, 1)
            }
            
            print(f"For {quantity_in_grams}g: {result}")
            return result
            
        except Exception as e:
            print(f"Error getting nutrition data: {e}")
            return None
    
    def _convert_to_grams(self, quantity: float, unit: str) -> float:
        """
        Convert various units to grams
        This is a simplified conversion - you may want to expand this
        """
        unit = unit.lower()
        
        # Direct gram measurements
        if unit in ["g", "grams", "gram"]:
            return quantity
        
        # Milliliters (assume water density for liquids)
        if unit in ["ml", "milliliters", "milliliter"]:
            return quantity
        
        # Common conversions
        conversions = {
            "kg": 1000,
            "kilograms": 1000,
            "kilogram": 1000,
            "oz": 28.35,
            "ounces": 28.35,
            "ounce": 28.35,
            "lb": 453.59,
            "lbs": 453.59,
            "pounds": 453.59,
            "pound": 453.59,
            "cup": 240,  # Approximate for solids
            "cups": 240,
            "tbsp": 15,
            "tablespoon": 15,
            "tablespoons": 15,
            "tsp": 5,
            "teaspoon": 5,
            "teaspoons": 5,
        }
        
        return quantity * conversions.get(unit, 100)  # Default 100g if unknown unit
