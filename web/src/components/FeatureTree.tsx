import type { ReactElement } from "react";
import { hotkeysCoreFeature, syncDataLoaderFeature, Tree, TreeItem, useTree } from "@alexgorbatchev/shadcn/tree";
import { nestFeatures } from "../lib/featureUtils";
import type { IFeatureNode } from "../types";

interface IFeatureTreeProps {
  /** Full names, as Android spells them. */
  features: string[];
}

const ROOT = "root";

function listAll(node: IFeatureNode): IFeatureNode[] {
  return [node, ...node.children.flatMap(listAll)];
}

/** What a phone can do, by family. The hardware is open at first, because agents ask for that the most. */
export function FeatureTree({ features }: IFeatureTreeProps): ReactElement {
  // The tree object stays the same while its rows change, which the compiler would take for no change.
  "use no memo";
  const root: IFeatureNode = { id: ROOT, name: "Features", count: features.length, children: nestFeatures(features) };
  const nodes = new Map(listAll(root).map((node) => [node.id, node]));
  const tree = useTree<IFeatureNode>({
    rootItemId: ROOT,
    initialState: { expandedItems: ["Hardware"] },
    getItemName: (item) => item.getItemData().name,
    isItemFolder: (item) => item.getItemData().children.length > 0,
    dataLoader: {
      getItem: (id) => nodes.get(id) ?? root,
      getChildren: (id) => (nodes.get(id)?.children ?? []).map((child) => child.id),
    },
    features: [syncDataLoaderFeature, hotkeysCoreFeature],
  });
  return (
    <div data-testid="FeatureTree">
      <Tree
        tree={tree}
        label="Features"
        renderItem={(item) => {
          const { count } = item.getItemData();
          return (
            <TreeItem
              item={item}
              hasIcon={false}
              description={item.isFolder() ? count : undefined}
              descriptionLabel={item.isFolder() ? `${count} features` : undefined}
            />
          );
        }}
      />
    </div>
  );
}
