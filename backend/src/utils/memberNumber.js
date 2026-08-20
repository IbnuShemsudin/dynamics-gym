import Member from "../models/Member.js";

export const generateMemberNumber = async () => {
  const lastMember = await Member.findOne()
    .sort({ createdAt: -1 })
    .select("memberNumber");

  let nextNumber = 1;

  if (lastMember?.memberNumber) {
    const match =
      lastMember.memberNumber.match(
        /DYN-(\d+)/
      );

    if (match) {
      nextNumber =
        parseInt(match[1], 10) + 1;
    }
  }

  return `DYN-${String(nextNumber).padStart(
    6,
    "0"
  )}`;
};