

const brandList = [
  {
    id: 1,
    name: 'Apple',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/647px-Apple_logo_black.svg.png',
    contactEmail: 'contact@apple.com',
    productsCount: 10,
    description: 'Apple Inc. is a technology company that designs, manufactures, and markets consumer electronics, software, and online services. The company is known for its innovative products such as the iPhone, iPad, Mac computers, Apple Watch, and Apple TV.',
    slug: 'apple',
    status: 'active',
    createdDate: '2023-01-01',
    dateModified: '2023-01-01',

  },
  {
    id: 2,
    name: 'Samsung',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Samsung_Logo.svg/647px-Samsung_Logo.svg.png',
    contactEmail: 'contact@samsung.com',
    productsCount: 15,
    description: 'Samsung is a multinational conglomerate that produces a wide range of products, including smartphones, televisions, home appliances, and semiconductors. The company is known for its innovation and high-quality products.',
    slug: 'samsung',
    status: 'active',
    createdDate: '2023-01-01',
    dateModified: '2023-01-01',
  },
  {
    id: 3,
    name: 'Google',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/647px-Google_2015_logo.svg.png',
    contactEmail: 'contact@google.com',
    productsCount: 20,
    description: 'Google is a technology company that specializes in internet-related services and products, including search engines, online advertising, cloud computing, software, and hardware.',
    slug: 'google',
    status: 'active',
    createdDate: '2023-01-01',
    dateModified: '2023-01-01',
  },
];

export default brandList;

export function getBrands() {
  return brandList;
}

export function getBrandById(id: number) {
  return brandList.find(brand => brand.id === id);
}

export function addBrand(brand: Omit<typeof brandList[0], 'id'>) {
  const newBrand = { ...brand, id: brandList.length + 1 };
  brandList.push(newBrand);
  return newBrand;
}

export function updateBrand(id: number, updatedFields: Partial<typeof brandList[0]>) {
  const brand = getBrandById(id);
  if (brand) {
    Object.assign(brand, updatedFields);
    return brand;
  }
  return null;
}

export function deleteBrand(id: number) {
  const index = brandList.findIndex(brand => brand.id === id);
  if (index !== -1) {
    return brandList.splice(index, 1)[0];
  }
  return null;
}