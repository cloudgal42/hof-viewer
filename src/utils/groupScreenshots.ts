import type { City, Screenshot } from "../types/City.ts";
import type { GroupedCityRowSetting } from "../types/GroupedCityRowSetting.ts";
import type { CityNameProperties } from "../types/CityNameProperties.ts";
import { getUniqueCityNameProperties } from "./uniqueCityNameProperties.ts";

interface TotalScreenshotStats {
  combinedStats?: City;
}

interface UncombinedScreenshots extends Screenshot {
  parentName: string;
  parentNameTranslated?: string;
  parentNameLatinized?: string;
  isUsingModifiedSettings: boolean;
}

// Group all stats of each unique city name into one.
export function groupScreenshots(
  screenshotsToGroup: Screenshot[],
  customGroupedSettings?: GroupedCityRowSetting[],
) {
  let groupedScreenshots: UncombinedScreenshots[][] = [];
  const groupedCities: City[] = [];
  const hasSettingsForCityCreator =
    typeof customGroupedSettings !== "undefined";

  // 1. Get all distinct city names. Use Set() to filter down to only unique values
  // Reference: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/Set
  const cityNames: CityNameProperties[] = screenshotsToGroup.map((entry) => ({
    cityName: entry.cityName,
    cityNameTranslated: entry.cityNameTranslated,
    cityNameLatinized: entry.cityNameLatinized,
  }));
  const uniqueCityNames = getUniqueCityNameProperties(cityNames);

  // 2. Combine all unique city entries into 1 array
  if (hasSettingsForCityCreator) {
    groupedScreenshots = customGroupedSettings?.map((setting) => {
      const groupCandidateNames = setting.groupCandidates.map((candidate) =>
        candidate.name
      );
      return screenshotsToGroup
        .filter((city) => groupCandidateNames.includes(city.cityName))
        .map((city) => ({
          ...city,
          parentName: setting.groupedCityName,
          parentNameTranslated: setting.translatedGroupedCityName,
          parentNameLatinized: setting.latinizedGroupedCityName,
          isUsingModifiedSettings: setting.isModified,
        }));
    });
  } else {
    uniqueCityNames.forEach((cityNameProperties) => {
      const cityScreenshots = screenshotsToGroup
        .filter((city) =>
          city.cityName.toLowerCase() ===
            cityNameProperties.cityName.toLowerCase()
        )
        .map((city) => ({
          ...city,
          parentName: cityNameProperties.cityName,
          parentNameTranslated: cityNameProperties.cityNameTranslated,
          parentNameLatinized: cityNameProperties.cityNameLatinized,
          isUsingModifiedSettings: false,
        }));
      groupedScreenshots.push(cityScreenshots);
    });
  }

  // 3. Iterate through groupedScreenshots[], and push the new data into groupedCities[]
  // This combines stats of all grouped cities
  groupedScreenshots.forEach((screenshotArr) => {
    const screenshotStat: TotalScreenshotStats = {};
    screenshotArr.forEach((screenshot) => {
      screenshotStat.combinedStats = {
        id: screenshot.id,
        isApproved: screenshot.isApproved,
        isReported: screenshot.isReported,
        favoritesCount: (!screenshotStat.combinedStats?.favoritesCount)
          ? screenshot.favoritesCount
          : screenshotStat.combinedStats.favoritesCount +
            screenshot.favoritesCount,
        favoritingPercentage: 0, // FIXME
        viewsCount: (!screenshotStat.combinedStats?.viewsCount)
          ? screenshot.viewsCount
          : screenshotStat.combinedStats.viewsCount + screenshot.viewsCount,
        uniqueViewsCount: (!screenshotStat.combinedStats?.uniqueViewsCount)
          ? screenshot.uniqueViewsCount
          : screenshotStat.combinedStats.uniqueViewsCount +
            screenshot.uniqueViewsCount,
        cityName: screenshot.parentName || screenshot.cityName,
        cityNameLatinized: screenshot.parentNameLatinized ||
          screenshot.cityNameLatinized,
        cityNameLocale: screenshot.cityNameLocale,
        cityNameTranslated: screenshot.parentNameTranslated ||
          screenshot.cityNameTranslated,
        cityMilestone: screenshot.cityMilestone,
        cityPopulation: screenshot.cityPopulation,
        renderSettings: screenshot.renderSettings,
        renderConditions: {},
        createdAt: screenshotArr[0].createdAt,
        createdAtFormatted: screenshotArr[0].createdAtFormatted,
        createdAtFormattedDistance: screenshotArr[0].createdAtFormattedDistance,
        creator: screenshot.creator,
        creatorId: screenshot.creatorId,
        imageUrl4K: (!screenshotStat.combinedStats?.imageUrl4K)
          ? []
          : screenshotStat.combinedStats.imageUrl4K,
        imageUrlFHD: (!screenshotStat.combinedStats?.imageUrlFHD)
          ? []
          : screenshotStat.combinedStats.imageUrlFHD,
        imageUrlThumbnail: (!screenshotStat.combinedStats?.imageUrlThumbnail)
          ? []
          : screenshotStat.combinedStats.imageUrlThumbnail,
        mapName: screenshot.mapName,
        paradoxModIds: screenshot.paradoxModIds,
        shareParadoxModIds: screenshot.shareParadoxModIds,
        shareRenderSettings: screenshot.shareRenderSettings,
        __favorited: false,
        favorites: (!screenshotStat.combinedStats?.favorites)
          ? []
          : screenshotStat.combinedStats.favorites,
        views: (!screenshotStat.combinedStats?.views)
          ? []
          : screenshotStat.combinedStats.views,
        screenshots: (!screenshotStat.combinedStats?.screenshots)
          ? []
          : screenshotStat.combinedStats.screenshots,
        isUsingCustomOverrideSettings: screenshot.isUsingModifiedSettings,
        rank: null,
      };

      screenshotStat.combinedStats?.screenshots.push(screenshot);
      screenshotStat.combinedStats?.imageUrlFHD.push(screenshot.imageUrlFHD);
      screenshotStat.combinedStats?.imageUrl4K.push(screenshot.imageUrl4K);
      screenshotStat.combinedStats?.imageUrlThumbnail.push(
        screenshot.imageUrlThumbnail,
      );

      if (screenshotStat.combinedStats?.favorites && screenshot.favorites) {
        screenshotStat.combinedStats?.favorites.push(...screenshot.favorites);
      }
      if (screenshotStat.combinedStats?.views && screenshot.views) {
        screenshotStat.combinedStats?.views.push(...screenshot.views);
      }
    });

    if (screenshotStat.combinedStats) {
      screenshotStat.combinedStats.favoritingPercentage = Math.round(
        (screenshotStat.combinedStats.favoritesCount /
          screenshotStat.combinedStats.uniqueViewsCount) * 100,
      );
      groupedCities.push(screenshotStat.combinedStats);
    }
  });
  // 4. Return the grouped cities
  return groupedCities;
}
