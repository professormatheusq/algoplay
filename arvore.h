#ifndef ARVORE_H
#define ARVORE_H

/**
 * Estrutura que representa um nó na árvore binária.
 * 
 * Cada nó contém um valor inteiro e dois ponteiros:
 * - esquerda: aponta para a subárvore com valores menores.
 * - direita: aponta para a subárvore com valores maiores.
 */
typedef struct No {
    int valor;
    struct No* esquerda;
    struct No* direita;
} No;

// Cria um novo nó na memória heap e inicializa seus campos
No* criarNo(int valor);

// Insere um valor de forma recursiva na BST e retorna a nova raiz
No* inserir(No* raiz, int valor);

// Busca um valor na BST. Retorna o nó encontrado ou NULL se não existir
No* buscar(No* raiz, int valor);

// Remove um valor da BST e reorganiza a árvore. Retorna a nova raiz
No* remover(No* raiz, int valor);

// Encontra o nó com o menor valor (útil para remoção com dois filhos)
No* encontrarMinimo(No* raiz);

// Percursos da Árvore Binária (Recursivos)
void exibirPreOrdem(No* raiz);
void exibirEmOrdem(No* raiz);
void exibirPosOrdem(No* raiz);

// Libera toda a memória alocada para a árvore
void liberarArvore(No* raiz);

// Conta a quantidade total de nós na árvore
int contarNos(No* raiz);

// Retorna a altura da árvore binária
int obterAltura(No* raiz);

#endif // ARVORE_H
