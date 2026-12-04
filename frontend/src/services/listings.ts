
import type {
  HarvestListing,
  ListingFilters,
  ListingInput,
  ListingStatus,
  ListingView,
} from '../types';
import { ApiError, request } from '../lib/http';

type ApiListing = {
  id: number;
  farmerId: number;
  title: string;
  description: string;
  quantity: number;
  unit: string;
  startingPrice: number;
  quality: string;
  location: string;
  harvestDate: string;
  createdAt: string;
  status: string;
  farmer?: { id: number; fullName: string };
  crop?: { id: number; cropName: string };
  imageUrls?: string[];
};

type Crop = {
  id: number;
  categoryId: number;
  cropName: string;
  description?: string | null;
};

export type CropOption = {
  id: number;
  cropName: string;
};

export type CropCategory = {
  id: number;
  categoryName: string;
  crops: CropOption[];
};

const status = (value: string): ListingStatus =>
  value === 'Active'
    ? 'Available'
    : value === 'Closed'
      ? 'Sold'
      : 'Unavailable';

const grade = (quality: string): 'A' | 'B' | 'C' =>
  quality.toUpperCase().startsWith('A')
    ? 'A'
    : quality.toUpperCase().startsWith('C')
      ? 'C'
      : 'B';

function mapListing(value: ApiListing): ListingView {
  return {
    harvestId: value.id,
    farmerId: value.farmerId,
    cropName: value.crop?.cropName ?? value.title,
    quantity: value.quantity,
    unit: value.unit,
    grade: grade(value.quality),
    traits: [],
    location: value.location,
    harvestDate: value.harvestDate.slice(0, 10),
    startingPrice: value.startingPrice,
    description: value.description,
    status: status(value.status),
    createdAt: value.createdAt,
    imagePaths: value.imageUrls ?? [],
    imagePath: value.imageUrls?.[0],
    farmer: {
      userId: value.farmer?.id ?? value.farmerId,
      fullName: value.farmer?.fullName ?? 'Farmer',
      role: 'Farmer',
    },
    bidCount: 0,
    farmerRating: { average: null, count: 0 },
  };
}

async function currentUserId() {
  const user = await request<{ id: number }>('/api/User/me');
  return user.id;
}

/**
 * Finds an existing crop or registers a new one.
 * If another request registers the same crop first,
 * a 409 response is handled by retrieving the existing crop.
 */
async function cropIdFor(
  categoryId: number,
  name: string
): Promise<number> {
  const cropName = name.trim();

  if (!categoryId || categoryId <= 0) {
    throw new Error('Please choose a crop category.');
  }

  if (!cropName) {
    throw new Error('Please enter a crop name.');
  }

  // First, check whether the crop already exists.
  const crops = await request<Crop[]>('/api/Crop');

  const existingCrop = crops.find(
    (x) =>
      x.categoryId === categoryId &&
      x.cropName.trim().toLocaleLowerCase() ===
        cropName.toLocaleLowerCase()
  );

  if (existingCrop) {
    return existingCrop.id;
  }

  // Register the new crop under the selected category.
  try {
    const createdCrop = await request<Crop>('/api/Crop', {
      method: 'POST',
      body: JSON.stringify({
        categoryId,
        cropName,
        description: null,
      }),
    });

    return createdCrop.id;
  } catch (error) {
    // Another request may have registered the same crop
    // between our initial lookup and registration.
    if (!(error instanceof ApiError) || error.status !== 409) {
      throw error;
    }

    // Fetch the catalog again and reuse the existing crop ID.
    const refreshedCrops = await request<Crop[]>('/api/Crop');

    const duplicateCrop = refreshedCrops.find(
      (x) =>
        x.categoryId === categoryId &&
        x.cropName.trim().toLocaleLowerCase() ===
          cropName.toLocaleLowerCase()
    );

    if (duplicateCrop) {
      return duplicateCrop.id;
    }

    // If no matching crop was found, preserve the original error.
    throw error;
  }
}

function sortAndFilter(
  listings: ListingView[],
  f: ListingFilters
) {
  const search = f.search?.trim().toLowerCase();

  let out = listings.filter(
    (x) => x.status === 'Available'
  );

  if (search) {
    out = out.filter((x) =>
      x.cropName.toLowerCase().includes(search)
    );
  }

  if (f.location) {
    out = out.filter((x) => x.location === f.location);
  }

  if (f.minPrice != null) {
    out = out.filter(
      (x) => x.startingPrice >= f.minPrice!
    );
  }

  if (f.maxPrice != null) {
    out = out.filter(
      (x) => x.startingPrice <= f.maxPrice!
    );
  }

  if (f.minQuantity != null) {
    out = out.filter(
      (x) => x.quantity >= f.minQuantity!
    );
  }

  if (f.minGrade) {
    out = out.filter((x) => x.grade <= f.minGrade!);
  }

  return out.sort((a, b) =>
    f.sort === 'lowestPrice'
      ? a.startingPrice - b.startingPrice
      : f.sort === 'highestPrice'
        ? b.startingPrice - a.startingPrice
        : b.createdAt.localeCompare(a.createdAt)
  );
}

export const harvestService = {
  async catalog() {
    return request<CropCategory[]>('/api/Crop/catalog');
  },

  async search(filters: ListingFilters = {}) {
    const listings = await request<ApiListing[]>('/api/Listing');

    return sortAndFilter(listings.map(mapListing), filters);
  },

  async locations() {
    const listings = await request<ApiListing[]>('/api/Listing');

    return [
      ...new Set(listings.map((x) => x.location)),
    ].sort();
  },

  async get(id: number) {
    return mapListing(
      await request<ApiListing>(`/api/Listing/${id}`)
    );
  },

  async mine() {
    const [userId, listings, bids] = await Promise.all([
      currentUserId(),
      request<ApiListing[]>('/api/Listing'),
      request<Array<{ listingId: number }>>('/api/Bid'),
    ]);

    return listings
      .filter((x) => x.farmerId === userId)
      .map((value) => ({
        ...mapListing(value),
        // Show the actual number of bids, including accepted/completed bids.
        bidCount: bids.filter((bid) => bid.listingId === value.id).length,
      }));
  },

  async create(input: ListingInput): Promise<HarvestListing> {
    const cropId = await cropIdFor(
      input.categoryId,
      input.cropName
    );

    const body = {
      cropId,
      description: input.description,
      quantity: input.quantity,
      unit: input.unit,
      startingPrice: input.startingPrice,
      quality: input.grade,
      location: input.location,
      harvestDate: input.harvestDate,
      bidDeadline: new Date(
        Date.now() + 7 * 86_400_000
      ).toISOString(),
      imageUrls: input.imagePaths ?? [],
    };

    return mapListing(
      await request<ApiListing>('/api/Listing', {
        method: 'POST',
        body: JSON.stringify(body),
      })
    );
  },

  async update(id: number, input: ListingInput) {
    const cropId = await cropIdFor(
      input.categoryId,
      input.cropName
    );

    await request(`/api/Listing/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        cropId,
        description: input.description,
        quantity: input.quantity,
        unit: input.unit,
        startingPrice: input.startingPrice,
        quality: input.grade,
        location: input.location,
        harvestDate: input.harvestDate,
        bidDeadline: new Date(
          Date.now() + 7 * 86_400_000
        ).toISOString(),
        imageUrls: input.imagePaths ?? [],
      }),
    });
  },

  async remove(id: number) {
    await request(`/api/Listing/${id}`, {
      method: 'DELETE',
    });
  },

  async setStatus(
    _id: number,
    _status: Extract<
      ListingStatus,
      'Available' | 'Unavailable' | 'Sold'
    >
  ) {
    throw new Error(
      'Changing a listing status is not supported by the backend yet.'
    );
  },
};
