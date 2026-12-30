#include <stdio.h>

struct Node {
    int data;
    struct Node *left;
    struct Node *right;
};

void inorder(struct Node *root) {
    if (root == NULL) return;
    inorder(root->left);
    printf("%d ", root->data);
    inorder(root->right);
}

void preorder(struct Node *root) {
    if (root == NULL) return;
    printf("%d ", root->data);
    preorder(root->left);
    preorder(root->right);
}

void postorder(struct Node *root) {
    if (root == NULL) return;
    postorder(root->left);
    postorder(root->right);
    printf("%d ", root->data);
}

int main(void) {
    struct Node D = {10, NULL, NULL};
    struct Node E = {30, NULL, NULL};
    struct Node B = {20, &D, &E};
    struct Node C = {70, NULL, NULL};
    struct Node A = {50, &B, &C};

    printf("Inorder: ");
    inorder(&A);
    printf("\nPreorder: ");
    preorder(&A);
    printf("\nPostorder: ");
    postorder(&A);
    printf("\n");

    return 0;
}
