import type { ILoan, IPhoneUse } from "../types";

interface IHolder extends IPhoneUse {
  name: string;
}

/** Who has the loan's phone and why: whoever took it over, or else its borrower. */
export function holderOf(loan: ILoan): IHolder {
  if (loan.taken_by) {
    return { name: loan.taken_by, task: loan.taken_task ?? "", reference: loan.taken_reference ?? "" };
  }
  return { name: loan.owner, task: loan.task, reference: loan.reference ?? "" };
}
