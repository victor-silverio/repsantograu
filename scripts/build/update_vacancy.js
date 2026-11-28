const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.join(__dirname, '..', '..');
const vagasPath = path.join(rootDir, 'src', 'data', 'vagas.json');
const amenitiesPath = path.join(rootDir, 'src', 'data', 'amenities.json');
const indexPath = path.join(rootDir, 'src', 'pages', 'index.html');

function generateAmenitiesHtml(amenitiesData) {
  if (!amenitiesData || !Array.isArray(amenitiesData)) {
    return '';
  }

  return amenitiesData
    .map((item) => {
      return `<div class="flex items-start gap-3">
                <div class="mt-1 flex w-6 flex-shrink-0 justify-center">
                  <svg
                    class="text-repGold h-5 w-5"
                    viewBox="0 0 640 640"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="${item.iconPath}"
                      fill="currentColor"
                    ></path>
                  </svg>
                </div>
                <span class="text-gray-700"
                  >${item.content}</span
                >
              </div>`;
    })
    .join('\n');
}

function updateJsonLd(indexHtml, available, year) {
  const jsonLdRegex =
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
  const match = indexHtml.match(jsonLdRegex);

  if (match && match[1]) {
    try {
      const jsonLdContent = JSON.parse(match[1]);
      const graph = jsonLdContent['@graph'];

      if (Array.isArray(graph)) {
        const localBusiness = graph.find(
          (item) => item['@type'] === 'LocalBusiness'
        );

        if (localBusiness && localBusiness.description) {
          let cleanDesc = localBusiness.description
            .split(' (Vagas')[0]
            .split(' (vagas')[0]
            .trim();
          let newSuffix;

          if (available > 0) {
            newSuffix = ` (Vagas Disponíveis: ${available} para ${year})`;
          } else {
            newSuffix = ` (Vagas Esgotadas para ${year})`;
          }

          const newFullDesc = cleanDesc + newSuffix;

          if (localBusiness.description !== newFullDesc) {
            localBusiness.description = newFullDesc;
            const newScriptTag = `<script type="application/ld+json">
      ${JSON.stringify(jsonLdContent, null, 2)}
    </script>`;
            console.log('SEO: JSON-LD description updated.');
            return indexHtml.replace(jsonLdRegex, newScriptTag);
          }
        }
      }
    } catch (e) {
      console.warn('Warning: Failed to parse or update JSON-LD:', e);
    }
  }
  return indexHtml;
}

const { vagasSchema, amenitiesSchema } = require('./validate_data.js');

try {
  // Read and validate data
  const rawVagas = JSON.parse(fs.readFileSync(vagasPath, 'utf8'));
  const vagasValidation = vagasSchema.safeParse(rawVagas);
  if (!vagasValidation.success) {
    console.error('❌ ERRO DE VALIDAÇÃO EM vagas.json:');
    console.error(JSON.stringify(vagasValidation.error.format(), null, 2));
    process.exit(1);
  }
  const vagasData = vagasValidation.data;

  const rawAmenities = JSON.parse(fs.readFileSync(amenitiesPath, 'utf8'));
  const amenitiesValidation = amenitiesSchema.safeParse(rawAmenities);
  if (!amenitiesValidation.success) {
    console.error('❌ ERRO DE VALIDAÇÃO EM amenities.json:');
    console.error(JSON.stringify(amenitiesValidation.error.format(), null, 2));
    process.exit(1);
  }
  const amenitiesData = amenitiesValidation.data;

  const { year, total_slots, occupied_slots, room_type } = vagasData;
  const available = total_slots - occupied_slots;

  console.log(
    `Updating vacancy info for year ${year}. Available: ${available}`
  );

  // Read index.html
  let indexHtml = fs.readFileSync(indexPath, 'utf8');

  // 1. Update Vacancy Badge
  const badgeRegex = /<div[^>]*id="vacancy-badge"[^>]*>[\s\S]*?<\/div>/;
  let newBadgeHtml = '';

  if (available > 0) {
    const usageRatio = available / total_slots;
    const isVeryLowAvailability = usageRatio <= 0.25;
    const isLowAvailability = usageRatio <= 0.5;

    // Green badge (default)
    let badgeColorClass = 'bg-green-500';
    let pingColorClass = 'bg-green-400';
    let containerBorderClass = 'border-white/20 bg-white/10';

    if (isVeryLowAvailability) {
      // Red badge (<= 25%)
      badgeColorClass = 'bg-red-500';
      pingColorClass = 'bg-red-400';
      containerBorderClass = 'border-red-500/30 bg-red-500/20';
    } else if (isLowAvailability) {
      // Orange badge (<= 50%)
      badgeColorClass = 'bg-orange-500';
      pingColorClass = 'bg-orange-400';
      containerBorderClass = 'border-orange-500/30 bg-orange-500/20';
    }

    const vacancyText =
      available === 1
        ? `1 Vaga Disponível para ${year}`
        : `${available} Vagas Disponíveis para ${year}`;

    newBadgeHtml = `<div
            class="animate-fadeIn mb-6 inline-flex items-center gap-2 rounded-full border ${containerBorderClass} px-4 py-2 backdrop-blur-md"
            id="vacancy-badge"
          >
            <span class="relative flex h-3 w-3"
              ><span
                class="absolute inline-flex h-full w-full animate-ping rounded-full ${pingColorClass} opacity-75"
              ></span
              ><span
                class="relative inline-flex h-3 w-3 rounded-full ${badgeColorClass}"
              ></span></span
            ><span
              class="font-sans text-sm font-medium tracking-wide text-white md:text-base"
              >${vacancyText}</span
            >
          </div>`;
  } else {
    // Gray/Zinc badge (0%)
    newBadgeHtml = `<div
            class="animate-fadeIn mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-500/30 bg-zinc-500/20 px-4 py-2 backdrop-blur-md"
            id="vacancy-badge"
          >
            <span class="relative flex h-3 w-3">
              <span class="relative inline-flex h-3 w-3 rounded-full bg-zinc-500"></span>
            </span>
            <span class="font-sans text-sm font-medium tracking-wide text-white md:text-base">Vagas Esgotadas para ${year}</span>
          </div>`;
  }

  if (badgeRegex.test(indexHtml)) {
    indexHtml = indexHtml.replace(badgeRegex, newBadgeHtml);
    console.log('Vacancy badge updated.');
  } else {
    console.warn('Warning: Could not find #vacancy-badge in index.html');
  }

  // 2. Update FAQ Text (suporta room_type opcional e é idempotente)
  const faqRegex =
    /(As\s+vagas\s+são\s+abertas\s+semestralmente\.)(?:\s+Atualmente\s+as\s+vagas\s+são\s+para\s+[\s\S]*?\.)?(\s+O\s+valor\s+inclui)/g;
  const trimmedRoomType = (room_type || '').trim();
  const newFaqReplacement = trimmedRoomType
    ? `$1 Atualmente as vagas são para ${trimmedRoomType}.$2`
    : `$1$2`;

  if (faqRegex.test(indexHtml)) {
    indexHtml = indexHtml.replace(faqRegex, newFaqReplacement);
    console.log('FAQ text updated.');
  } else {
    console.warn('Warning: Could not find FAQ text pattern in index.html');
  }

  // 3. Update Amenities
  const startTagRegex = /<div[^>]*id="amenities-container"[^>]*>/i;
  const match = indexHtml.match(startTagRegex);

  if (match && amenitiesData.length > 0) {
    const startTag = match[0];
    const startIndex = match.index;
    const contentStartIndex = startIndex + startTag.length;

    let depth = 0;
    let traverseIndex = contentStartIndex;
    let closingIndex = -1;
    let foundClosing = false;

    // Helper to finding tag positions
    while (traverseIndex < indexHtml.length) {
      const remaining = indexHtml.substring(traverseIndex);
      // Find next <div or </div
      const nextDiv = remaining.search(/<\/?div/i);

      if (nextDiv === -1) break;

      const tagStart = traverseIndex + nextDiv;

      // Update traverseIndex to check this tag
      if (indexHtml.startsWith('<!--', tagStart)) {
        // This is a comment check, simplified, assuming no dive inside comments for now or low risk
        const commentEnd = indexHtml.indexOf('-->', tagStart);
        traverseIndex = commentEnd === -1 ? indexHtml.length : commentEnd + 3;
        continue;
      }

      if (indexHtml.substr(tagStart, 4).toLowerCase() === '<div') {
        depth++;
        traverseIndex = tagStart + 4;
      } else if (indexHtml.substr(tagStart, 5).toLowerCase() === '</div') {
        if (depth === 0) {
          closingIndex = tagStart;
          foundClosing = true;
          break;
        }
        depth--;
        traverseIndex = tagStart + 5;
      } else {
        traverseIndex = tagStart + 1;
      }
    }

    if (foundClosing) {
      const newAmenitiesContent = generateAmenitiesHtml(amenitiesData);
      const preContent = indexHtml.substring(0, contentStartIndex);
      const postContent = indexHtml.substring(closingIndex);

      indexHtml = preContent + '\n' + newAmenitiesContent + '\n' + postContent;
      console.log('Amenities updated correctly using tag counting.');
    } else {
      console.warn(
        'Warning: Could not find closing div for #amenities-container'
      );
    }
  } else {
    console.warn(
      'Warning: Could not find #amenities-container or no amenities data.'
    );
  }

  // 4. Update SEO (JSON-LD)
  indexHtml = updateJsonLd(indexHtml, available, year);

  // Write back to index.html
  fs.writeFileSync(indexPath, indexHtml, 'utf8');
  console.log(
    'Successfully updated index.html with vacancy and amenities info.'
  );

  // Format the file so format:check always passes on subsequent builds
  try {
    execSync(`npx prettier --write "${indexPath}"`, {
      cwd: rootDir,
      stdio: 'pipe',
    });
    console.log('index.html formatted by prettier.');
  } catch (err) {
    console.warn('Warning: prettier formatting failed:', err.message);
  }
} catch (error) {
  console.error('Error updating info:', error);
  process.exit(1);
}
