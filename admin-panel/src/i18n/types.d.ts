declare module 'i18next' {
  interface CustomTypeOptions {
    returnNull: false;
    returnEmptyString: false;
  }

  export function use(initReactI18next: ThirdPartyModule) {
    throw new Error('Function not implemented.');
  }
}
