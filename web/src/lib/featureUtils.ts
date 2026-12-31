import type { IFeatureNode } from "../types";

/** The families a phone's features come in. Within these an agent may leave out the prefix. */
const FAMILIES = [
  { name: "Hardware", prefix: "android.hardware." },
  { name: "Software", prefix: "android.software." },
  { name: "Google", prefix: "com.google.android.feature." },
];

interface IBranch {
  isFeature: boolean;
  branches: Map<string, IBranch>;
}

function createBranch(): IBranch {
  return { isFeature: false, branches: new Map() };
}

function grow(names: string[]): IBranch {
  const root = createBranch();
  for (const name of names) {
    let branch = root;
    for (const part of name.split(".")) {
      const next = branch.branches.get(part) ?? createBranch();
      branch.branches.set(part, next);
      branch = next;
    }
    branch.isFeature = true;
  }
  return root;
}

/** A branch as rows. One that only leads to a single other branch shares its row, as in `opengles.aep`. */
function toNode(id: string, name: string, branch: IBranch): IFeatureNode {
  const [only, ...others] = branch.branches;
  if (only && others.length === 0 && !branch.isFeature) {
    return toNode(`${id}.${only[0]}`, `${name}.${only[0]}`, only[1]);
  }
  const children = [...branch.branches].map(([part, next]) => toNode(`${id}.${part}`, part, next));
  const inside = children.reduce((sum, child) => sum + child.count, 0);
  return { id, name, count: inside + (branch.isFeature ? 1 : 0), children };
}

function toFamily(name: string, children: IFeatureNode[]): IFeatureNode[] {
  const count = children.reduce((sum, child) => sum + child.count, 0);
  return count === 0 ? [] : [{ id: name, name, count, children }];
}

/** A phone's features as a tree: by family, then by the parts of their names. */
export function nestFeatures(features: string[]): IFeatureNode[] {
  const families = FAMILIES.flatMap(({ name, prefix }) => {
    const names = features
      .filter((feature) => feature.startsWith(prefix))
      .map((feature) => feature.slice(prefix.length));
    return toFamily(
      name,
      [...grow(names).branches].map(([part, branch]) => toNode(`${name}/${part}`, part, branch)),
    );
  });
  const others = features.filter((feature) => !FAMILIES.some(({ prefix }) => feature.startsWith(prefix)));
  return [
    ...families,
    ...toFamily(
      "Other",
      others.map((name) => ({ id: `Other/${name}`, name, count: 1, children: [] })),
    ),
  ];
}
