// Keep offices and commercial coverage distinct for future Organization / ContactPoint data.
export const velksContacts = {
  offices: {
    main: {
      country: 'LU',
      postalAddress: { streetAddress: '57, Avenue de la Gare', postalCode: 'L-1611', addressLocality: 'Luxembourg' },
      address: '57, Avenue de la Gare, L-1611 Luxembourg, Luxembourg',
      map: 'https://www.google.com/maps/search/?api=1&query=57%20Avenue%20de%20la%20Gare%2C%20L-1611%20Luxembourg',
    },
    secondary: {
      country: 'FR',
      postalAddress: { streetAddress: '17 Rue du Général Pershing', postalCode: 'F-54400' },
      address: '17 Rue du Général Pershing, F-54400, France',
      map: 'https://www.google.com/maps/place/VELKS+Group/@49.515408,5.7632375,17z/data=!3m1!4b1!4m6!3m5!1s0x47eac9655445bac3:0x888353f37dfbbd8c!8m2!3d49.5154045!4d5.7658124!16s%2Fg%2F11w9439qrp?entry=ttu&g_ep=EgoyMDI2MTExOC4xIKXMDSoASAFQAw%3D%3D',
      whatsapp: { number: '33761569686', display: '+33 761 56 96 86' },
    },
  },
  representatives: {
    spain: { areaServed: 'ES', city: 'Alicante', whatsapp: { number: '34632626550', display: '+34 632 626 550' } },
    portugal: { areaServed: 'PT', telephone: { number: '+351920539008', display: '+351 920 539 008' } },
  },
  email: 'velksgroup@gmail.com',
} as const;

// Global conversion is enabled only after explicit operational approval.
export const conversionWhatsApp = {
  recipient: velksContacts.representatives.spain.whatsapp,
  enabled: true,
} as const;
