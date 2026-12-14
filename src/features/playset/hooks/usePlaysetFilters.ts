import { type ChangeEvent, useState } from "react";
import type { Mod } from "../../../types/Mod";
import { assetCategoryMatches } from "../helpers/pdxModsCategoryMatch";

interface ModTypes {
  mod: boolean;
  map: boolean;
  prefab: boolean;
}

export const usePlaysetFilters = (
  data: Mod[] | undefined,
  onSelectFilters: () => void,
) => {
  const [packageType, setPackageType] = useState<ModTypes>({
    mod: false,
    map: false,
    prefab: false,
  });
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const pkgTypeAsList = Object.entries(packageType)
    .filter(([_, value]) => value === true)
    .map(([key, _]) => {
      if (key === "mod") return "code mod";
      return key;
    });

  function filterPackageType(list: Mod[]) {
    if (pkgTypeAsList.length === 0) return list;

    return list.filter((mod) => {
      // Filters out any assets that are labelled as "Code Mods"
      // due to using old way of importing assets/EAI
      // Some assets will still be included due to lack of a "Prefab" tag
      if (
        pkgTypeAsList.includes("code mod") &&
        !pkgTypeAsList.includes("prefab") &&
        mod.tags.includes("prefab")
      ) return false;
      return mod.tags.some((tag) => pkgTypeAsList.includes(tag.toLowerCase()));
    });
  }

  function filterAssetCategories(list: Mod[]) {
    if (selectedCategories.length === 0) return list;

    return list.filter((item) =>
      selectedCategories.some((category) =>
        assetCategoryMatches[category](item.tags)
      )
    );
  }

  const filteredModList = filterAssetCategories(filterPackageType(data || []));
  const isPlaysetFiltered = Object.values(packageType).some((value) =>
    value === true
  );

  function handleSetType(e: ChangeEvent<HTMLInputElement>) {
    const { name, checked } = e.currentTarget;

    setPackageType((a) => {
      return { ...a, [name]: checked };
    });
    onSelectFilters();
  }

  function handleSetCategory(e: ChangeEvent<HTMLInputElement>) {
    const copy = [...selectedCategories];
    const { name, checked } = e.currentTarget;

    if (!checked) {
      copy.splice(selectedCategories.indexOf(name), 1);
    } else {
      copy.push(name);
    }

    onSelectFilters();
    setSelectedCategories(copy);
  }

  const categoriesCount = [
    {
      categoryName: "Buildings",
      value: "buildings",
      count: data?.filter((mod) => assetCategoryMatches.buildings(mod.tags))
        .length ?? 0,
    },
    {
      categoryName: "Props",
      value: "props",
      count:
        data?.filter((mod) => assetCategoryMatches.props(mod.tags)).length ?? 0,
    },
    {
      categoryName: "Vehicles",
      value: "vehicles",
      count:
        data?.filter((mod) => assetCategoryMatches.vehicles(mod.tags)).length ??
          0,
    },
    {
      categoryName: "Roads",
      value: "roads",
      count:
        data?.filter((mod) => assetCategoryMatches.roads(mod.tags)).length ?? 0,
    },
    {
      categoryName: "Vegetation",
      value: "vegetation",
      count: data?.filter((mod) => assetCategoryMatches.vegetation(mod.tags))
        .length ?? 0,
    },
    {
      categoryName: "Surfaces",
      value: "surfaces",
      count:
        data?.filter((mod) => assetCategoryMatches.surfaces(mod.tags)).length ??
          0,
    },
    {
      categoryName: "Creatures",
      value: "creatures",
      count: data?.filter((mod) => assetCategoryMatches.creatures(mod.tags))
        .length ?? 0,
    },
    {
      categoryName: "Asset Packs",
      value: "assetPacks",
      count: data?.filter((mod) => assetCategoryMatches.assetPacks(mod.tags))
        .length ?? 0,
    },
  ].filter((entry) => entry.count !== 0);

  return {
    filteredModList,
    isPlaysetFiltered,
    packageType,
    pkgTypeAsList,
    selectedCategories,
    categoriesCount,
    handleSetType,
    handleSetCategory,
  };
};
