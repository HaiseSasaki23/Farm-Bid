
import { useEffect, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import type { HarvestListing, ListingInput } from '../types';
import { harvestService } from '../services';
import type { CropCategory } from '../services/listings';
import {
  GRADE_INFO,
  PROVINCES,
  TRAITS,
  TRAIT_LABEL,
  readImage,
} from '../lib/format';
import type { Grade, Trait } from '../types';
import { ErrorBanner } from './ui';

type Errors = Partial<Record<keyof ListingInput, string>>;

export function validateListing(v: ListingInput): Errors {
  const e: Errors = {};

  if (!v.categoryId || v.categoryId <= 0) {
    e.categoryId = 'Choose a crop category.';
  }

  if (!v.cropName.trim()) {
    e.cropName = 'Enter a crop name or choose a variety.';
  }

  if (!(v.quantity > 0)) {
    e.quantity = 'Enter a quantity greater than 0.';
  }

  if (!v.location.trim()) {
    e.location = 'Enter where the harvest is located.';
  }

  if (!v.harvestDate) {
    e.harvestDate = 'Choose the harvest date.';
  } else if (v.harvestDate > new Date().toISOString().slice(0, 10)) {
    e.harvestDate = 'Harvest date cannot be in the future.';
  }

  if (!(v.startingPrice > 0)) {
    e.startingPrice = 'Enter a starting price greater than 0.';
  }

  if (!v.description.trim()) {
    e.description = 'Add a short description so buyers know what to expect.';
  }

  return e;
}

// "Rice (Jasmine)" -> { type: "Rice", variety: "Jasmine" }.
const split = (name: string) => {
  const m = name.match(/^(.*?)\s*\((.+)\)\s*$/);

  return m
    ? { type: m[1], variety: m[2] }
    : { type: name, variety: '' };
};

export function ListingForm({
  initial,
  submitLabel,
  busy,
  serverError,
  onSubmit,
  onCancel,
}: {
  initial?: HarvestListing;
  submitLabel: string;
  busy?: boolean;
  serverError?: string | null;
  onSubmit: (v: ListingInput) => void;
  onCancel: () => void;
}) {
  const [v, setV] = useState({
    cropName: initial?.cropName ?? '',
    quantity: initial ? String(initial.quantity) : '',
    unit: 'kg',
    grade: (initial?.grade ?? 'B') as Grade,
    traits: (initial?.traits ?? []) as Trait[],
    location: initial?.location ?? '',
    harvestDate: initial?.harvestDate ?? new Date().toISOString().slice(0, 10),
    startingPrice: initial ? String(initial.startingPrice) : '',
    description: initial?.description ?? '',
    imagePath: initial?.imagePath,
    imagePaths: initial?.imagePaths ?? (initial?.imagePath ? [initial.imagePath] : []),
  });

  const [errors, setErrors] = useState<Errors>({});
  const [photoError, setPhotoError] = useState<string | null>(null);

  const set = <K extends keyof typeof v>(
    k: K,
    val: (typeof v)[K]
  ) => setV((p) => ({ ...p, [k]: val }));

  const [catalog, setCatalog] = useState<CropCategory[] | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [typed, setTyped] = useState(initial?.cropName ?? '');

  useEffect(() => {
    let alive = true;

    harvestService.catalog()
      .then((list) => {
        if (!alive) return;

        setCatalog(list);

        if (initial) {
          const hit = list.find((c) =>
            c.crops.some(
              (x) =>
                x.cropName.toLowerCase() ===
                initial.cropName.toLowerCase()
            )
          );

          if (hit) {
            setCategoryId(String(hit.id));
            setTyped(split(initial.cropName).type);
          }
        }
      })
      .catch(() => {
        if (alive) setCatalog([]);
      });

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryCrops =
    catalog?.find((c) => String(c.id) === categoryId)?.crops ?? [];

  const types = [
    ...new Set(categoryCrops.map((x) => split(x.cropName).type)),
  ];

  const optionsFor = (t: string) =>
    categoryCrops.filter((x) => split(x.cropName).type === t);

  const matchType = (text: string) =>
    types.find(
      (t) => t.toLowerCase() === text.trim().toLowerCase()
    ) ?? '';

  const matched = matchType(typed);
  const options = matched ? optionsFor(matched) : [];

  const needsVariety = options.some(
    (x) => split(x.cropName).variety
  );

  const typeCrop = (text: string) => {
    setTyped(text);

    const m = matchType(text);
    const opts = m ? optionsFor(m) : [];

    // Suggestions are optional. Preserve custom crop names.
    if (
      opts.length === 1 &&
      !split(opts[0].cropName).variety
    ) {
      set('cropName', opts[0].cropName);
    } else {
      set('cropName', text.trim());
    }

    setErrors((previous) => ({
      ...previous,
      cropName: undefined,
    }));
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();

    const selectedVariety = options.find(
      (x) => x.cropName === v.cropName
    );

    const input: ListingInput = {
      ...v,
      imagePath: v.imagePaths[0],
      imagePaths: v.imagePaths,
      categoryId: Number(categoryId),
      cropName: needsVariety
        ? selectedVariety?.cropName ?? ''
        : typed.trim(),
      quantity: Number(v.quantity),
      startingPrice: Number(v.startingPrice),
    };

    const errs = validateListing(input);
    setErrors(errs);

    if (Object.keys(errs).length === 0) {
      onSubmit(input);
    }
  };

  const pick = async (files?: FileList | null) => {
    if (!files?.length) return;

    setPhotoError(null);

    try {
      const selected = Array.from(files).slice(0, 8);
      const images = await Promise.all(selected.map((file) => readImage(file)));
      setV((previous) => ({ ...previous, imagePaths: [...previous.imagePaths, ...images].slice(0, 8), imagePath: images[0] ?? previous.imagePath }));
    } catch (e) {
      setPhotoError(
        e instanceof Error
          ? e.message
          : 'Could not use that photo.'
      );
    }
  };

  const err = (k: keyof ListingInput) =>
    errors[k] ? (
      <span className="error-text">{errors[k]}</span>
    ) : null;

  const cropError = errors.cropName ? (
    <span className="error-text">{errors.cropName}</span>
  ) : null;

  return (
    <form onSubmit={submit} noValidate className="stack">
      {serverError && <ErrorBanner message={serverError} />}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="cat">Category</label>

          <select
            id="cat"
            className={`select ${
              errors.categoryId ? 'invalid' : ''
            }`}
            value={categoryId}
            disabled={catalog === null || catalog.length === 0}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setTyped('');
              set('cropName', '');

              setErrors((previous) => ({
                ...previous,
                categoryId: undefined,
                cropName: undefined,
              }));
            }}
          >
            <option value="">
              {catalog === null
                ? 'Loading categories…'
                : catalog.length === 0
                  ? 'Categories unavailable'
                  : 'Choose a category'}
            </option>

            {(catalog ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.categoryName}
              </option>
            ))}
          </select>

          {err('categoryId')}

          {catalog?.length === 0 && (
            <span className="error-text">
              Could not load crop categories. Please refresh and try again.
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="crop">Crop name</label>

          <input
            id="crop"
            className={`input no-arrow ${
              errors.cropName ? 'invalid' : ''
            }`}
            list="crop-types"
            autoComplete="off"
            value={typed}
            disabled={!categoryId}
            onChange={(e) => typeCrop(e.target.value)}
            placeholder={
              categoryId
                ? 'Type any crop name'
                : 'Choose a category first'
            }
          />

          <datalist id="crop-types">
            {types.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>

          {cropError}

          <span className="hint">
            Suggestions are optional. You can enter a new crop name.
          </span>
        </div>

        {needsVariety && matched && (
          <div className="field full">
            <label htmlFor="variety">Variety</label>

            <select
              id="variety"
              className={`select ${
                errors.cropName ? 'invalid' : ''
              }`}
              value={
                options.some((x) => x.cropName === v.cropName)
                  ? v.cropName
                  : ''
              }
              onChange={(e) => {
                set('cropName', e.target.value);

                setErrors((previous) => ({
                  ...previous,
                  cropName: undefined,
                }));
              }}
            >
              <option value="">Choose a variety</option>

              {options.map((x) => (
                <option key={x.id} value={x.cropName}>
                  {split(x.cropName).variety}
                </option>
              ))}
            </select>

            {cropError}
          </div>
        )}

        <div className="field">
          <label htmlFor="qty">Total quantity (kg)</label>

          <input
            id="qty"
            type="number"
            min="0"
            step="any"
            className={`input ${
              errors.quantity ? 'invalid' : ''
            }`}
            value={v.quantity}
            onChange={(e) => set('quantity', e.target.value)}
          />

          <span className="hint">
            Sold as one bulk lot. Buyers bid on the whole amount.
          </span>

          {err('quantity')}
        </div>

        <div className="field">
          <label htmlFor="hd">Harvest date</label>

          <input
            id="hd"
            type="date"
            className={`input ${
              errors.harvestDate ? 'invalid' : ''
            }`}
            value={v.harvestDate}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => set('harvestDate', e.target.value)}
          />

          {err('harvestDate')}
        </div>

        <div className="field full">
          <label htmlFor="loc">Location</label>

          <input
            id="loc"
            className={`input ${
              errors.location ? 'invalid' : ''
            }`}
            list="provinces"
            value={v.location}
            onChange={(e) => set('location', e.target.value)}
            placeholder="Province or city"
          />

          <datalist id="provinces">
            {PROVINCES.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>

          {err('location')}
        </div>

        <div className="field full">
          <label id="grade-label">Grade</label>

          <div
            className="grade-pick"
            role="radiogroup"
            aria-labelledby="grade-label"
          >
            {(['A', 'B', 'C'] as Grade[]).map((g) => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={v.grade === g}
                className={v.grade === g ? 'on' : ''}
                onClick={() => set('grade', g)}
              >
                <strong>
                  Grade {g} · {GRADE_INFO[g].label}
                </strong>
                <span>{GRADE_INFO[g].blurb}</span>
              </button>
            ))}
          </div>

          <span className="hint">
            Pick the grade that honestly matches the harvest. Buyers rate you after each sale.
          </span>
        </div>

        <div className="field full">
          <label id="traits-label">
            What is true about this harvest?
          </label>

          <div
            className="row"
            role="group"
            aria-labelledby="traits-label"
            style={{ gap: 14 }}
          >
            {TRAITS.map((t) => (
              <label key={t} className="check">
                <input
                  type="checkbox"
                  checked={v.traits.includes(t)}
                  onChange={(e) =>
                    set(
                      'traits',
                      e.target.checked
                        ? [...v.traits, t]
                        : v.traits.filter((x) => x !== t)
                    )
                  }
                />

                {TRAIT_LABEL[t]}
              </label>
            ))}
          </div>
        </div>

        <div className="field full">
          <label htmlFor="price">Starting price per kg</label>

          <div className="input-affix">
            <span className="affix">₱</span>

            <input
              id="price"
              type="number"
              min="0"
              step="0.01"
              className={`input ${
                errors.startingPrice ? 'invalid' : ''
              }`}
              value={v.startingPrice}
              onChange={(e) =>
                set('startingPrice', e.target.value)
              }
            />
          </div>

          <span className="hint">
            Buyers cannot bid below this price.
          </span>

          {err('startingPrice')}
        </div>

        <div className="field full">
          <label htmlFor="desc">Description</label>

          <textarea
            id="desc"
            className={`textarea ${
              errors.description ? 'invalid' : ''
            }`}
            value={v.description}
            onChange={(e) =>
              set('description', e.target.value)
            }
            placeholder="Grade, packaging, moisture, how soon it should be picked up…"
          />

          {err('description')}
        </div>

        <div className="field full">
          <label>Product photo</label>

          <div className="row">
            {v.imagePaths.map((image, index) => <div key={`${image.slice(0, 20)}-${index}`} style={{ width: 82, position: 'relative' }} className="crop-art sm"><img src={image} alt={`Selected product ${index + 1}`} style={{ width: 82, height: 52 }} /><button type="button" className="btn ghost sm" style={{ position: 'absolute', right: 0, top: 0, padding: 2 }} onClick={() => setV((previous) => { const imagePaths = previous.imagePaths.filter((_, i) => i !== index); return { ...previous, imagePaths, imagePath: imagePaths[0] }; })}><Trash2 size={12} /></button></div>)}

            <label
              className="btn secondary sm"
              style={{ cursor: 'pointer' }}
            >
              <ImagePlus size={16} />

              {v.imagePaths.length ? 'Add more photos' : 'Add photos'}

              <input
                type="file"
                accept="image/*"
                className="sr-only"
                multiple
                onChange={(e) => pick(e.target.files)}
              />
            </label>

          </div>

          {photoError && (
            <span className="error-text">{photoError}</span>
          )}

          <span className="hint">
            Optional. Listings with a photo get more bids.
          </span>
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn secondary"
          onClick={onCancel}
          disabled={busy}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="btn primary"
          disabled={busy || catalog === null || catalog.length === 0}
        >
          {busy && <span className="spinner" />}
          {' '}{submitLabel}
        </button>
      </div>
    </form>
  );
}
