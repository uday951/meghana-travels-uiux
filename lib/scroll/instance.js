/* Holds the single live journey instance so the rail (and anything else) can read stop positions. */
let journey = null;
export const setJourney = (j) => { journey = j; };
export const getJourney = () => journey;
